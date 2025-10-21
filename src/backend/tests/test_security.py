import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.models.sql_models import Customer
from app.services.user_service import UserService
from app.core.security import get_password_hash, verify_password, needs_update_password_hash
from passlib.context import CryptContext
import importlib
import app.core.security as sec

# Create an in-memory SQLite database for tests
engine = create_engine("sqlite:///:memory:")
SessionTest = sessionmaker(bind=engine)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = SessionTest()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

def test_hash_and_verify_long_password():
    # Hash and verify a very long password using the new pre-hash + bcrypt scheme
    p = "p" * 200
    h = get_password_hash(p)
    assert h is not None
    assert h.startswith(("$2a$", "$2b$", "$2y$"))
    assert verify_password(p, h)

def test_create_customer_stores_bcrypt_hash(db_session):
    # Ensure that create_customer stores a bcrypt-prefixed hash
    from app.services.user_service import UserService
    from app.schemas.pydantic_models import CustomerCreate

    svc = UserService(db_session)
    data = CustomerCreate(firstName="A", lastName="B", email="c@example.com", password="longpass123")
    user = svc.create_customer(data)
    assert user.password.startswith(("$2a$", "$2b$", "$2y$"))
    assert verify_password("longpass123", user.password)

def test_authenticate_and_upgrade(db_session):
    # Simulate a legacy non-bcrypt stored hash (sha256_crypt) so authenticate upgrades it
    old_ctx = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
    password = "legacy-pass-123"
    old_hash = old_ctx.hash(password)

    # create user (use only columns defined on the model)
    user = Customer(email="test@example.com", password=old_hash)
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    service = UserService(db_session)
    # Ensure our app is using the new bcrypt convention (no external dependency required)
    authenticated = service.authenticate_customer("test@example.com", password)
    assert authenticated is not None

    # After authentication, stored password should have been upgraded to bcrypt-prefixed hash
    db_session.refresh(authenticated)
    assert authenticated.password != old_hash
    assert authenticated.password.startswith(("$2a$", "$2b$", "$2y$"))
    assert verify_password(password, authenticated.password)

def test_authenticate_and_upgrade(db_session):
    # Set up a user with an older legacy hash explicitly (use sha256_crypt so test does not require bcrypt)
    old_ctx = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
    password = "legacy-pass-123"
    old_hash = old_ctx.hash(password)

    # create user (use only columns defined on the model)
    user = Customer(email="test@example.com", password=old_hash)
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    service = UserService(db_session)
    # For the upgrade to occur, ensure the app's pwd_context prefers argon2 during authentication.
    try:
        import argon2  # type: ignore
    except Exception:
        pytest.skip("argon2 not installed in this environment; skipping upgrade test")

    old_app_ctx = sec.pwd_context
    sec.pwd_context = CryptContext(schemes=["argon2", "bcrypt_sha256"], deprecated="auto")
    try:
        authenticated = service.authenticate_customer("test@example.com", password)
    finally:
        sec.pwd_context = old_app_ctx
    assert authenticated is not None

    # After authentication, the stored password should be upgraded to the app's current scheme (likely argon2 or bcrypt_sha256)
    db_session.refresh(authenticated)
    assert authenticated.password != old_hash
    # and the new hash verifies
    from app.core.security import verify_password
    assert verify_password(password, authenticated.password)
