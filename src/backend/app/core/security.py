import os
from datetime import datetime, timedelta
from typing import Optional
import jwt
import bcrypt
import hashlib
import base64

from app.core.config import settings


# Password hashing convention:
# 1) Pre-hash the UTF-8 password with SHA-256
# 2) Base64-encode the digest
# 3) Pass the base64 bytes to bcrypt.hashpw / bcrypt.checkpw
def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    try:
        pw_bytes = plain_password.encode("utf-8")
        pre = hashlib.sha256(pw_bytes).digest()
        encoded = base64.b64encode(pre)
        return bcrypt.checkpw(encoded, hashed_password.encode("utf-8"))
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    pw_bytes = password.encode("utf-8")
    pre = hashlib.sha256(pw_bytes).digest()
    encoded = base64.b64encode(pre)
    hashed = bcrypt.hashpw(encoded, bcrypt.gensalt())
    return hashed.decode("utf-8")


def needs_update_password_hash(hashed_password: str) -> bool:
    """Return True when the stored hash is not in our new bcrypt(pre-hash) format.

    We consider a stored hash needing upgrade if it does not start with a bcrypt prefix
    ('$2a$', '$2b$', '$2y$'). This is conservative and avoids reliance on passlib.
    """
    if not hashed_password:
        return False
    return not hashed_password.startswith(("$2a$", "$2b$", "$2y$"))

# JWT functions
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt