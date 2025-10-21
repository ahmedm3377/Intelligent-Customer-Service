from sqlalchemy.orm import Session
from app.models.sql_models import Customer
from app.schemas.pydantic_models import CustomerCreate
from app.core.security import get_password_hash, verify_password, needs_update_password_hash
import logging

logger = logging.getLogger(__name__)

class UserService:
    """
    Handles all business logic and CRUD operations for Customer, Manager, and Agent users.
    """
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str) -> Customer | None:
        """Retrieves a customer by email address."""
        return self.db.query(Customer).filter(Customer.email == email).first()

    def authenticate_customer(self, email: str, plain_password: str, upgrade_on_login: bool = True) -> Customer | None:
        """Verify credentials and upgrade password hash to preferred scheme if necessary.

        Returns the Customer on success, or None on failure.
        """
        customer = self.get_user_by_email(email)
        if not customer:
            return None

        # Verify the password against the stored hash
        if not verify_password(plain_password, customer.password):
            return None

        # If the stored hash uses an older scheme or weaker params, re-hash and update
        if upgrade_on_login and needs_update_password_hash(customer.password):
            old_hash_sig = customer.password[:10]
            customer.password = get_password_hash(plain_password)
            self.db.add(customer)
            self.db.commit()
            self.db.refresh(customer)
            logger.info("Upgraded password hash for user %s (old sig=%s)", email, old_hash_sig)

        return customer

    def create_customer(self, customer_data: CustomerCreate) -> Customer:
        """
        Creates a new customer record after securely hashing the password.
        """
        # Hash the password before storing
        hashed_password = get_password_hash(customer_data.password)
        
        # Create the Customer instance with all required fields
        db_customer = Customer(
            email=customer_data.email,
            password=hashed_password,
            firstName=getattr(customer_data, "firstName", ""),
            lastName=getattr(customer_data, "lastName", ""),
            role="customer"
        )
        
        self.db.add(db_customer)
        self.db.commit()
        self.db.refresh(db_customer)
        return db_customer

# Add methods for getting agent/manager users here later.