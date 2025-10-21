from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from app.api.dependencies import get_db_session
from app.core.security import verify_password, create_access_token, get_password_hash
from app.core.config import settings
from app.schemas.pydantic_models import CustomerCreate, CustomerRead, Token, LoginRequest, AgentLoginRequest, AgentCreate, AgentRead
from app.services.user_service import UserService
from app.models.sql_models import SupportAgent
from app.services.manager_service import ManagerService

router = APIRouter(prefix="/auth", tags=["Authentication"])

# ==================== CUSTOMER AUTHENTICATION ====================

@router.post("/register", response_model=CustomerRead, status_code=status.HTTP_201_CREATED)
def register_customer(customer_data: CustomerCreate, db: Session = Depends(get_db_session)):
    """Registers a new customer account."""
    user_service = UserService(db)
    
    # Check if user already exists
    if user_service.get_user_by_email(customer_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create the user (hashing the password inside the service)
    new_customer = user_service.create_customer(customer_data)
    return new_customer


@router.post("/login", response_model=Token)
def login_for_access_token(login_data: LoginRequest, db: Session = Depends(get_db_session)):
    """Authenticates a customer and returns a JWT access token."""
    user_service = UserService(db)
    customer = user_service.authenticate_customer(login_data.email, login_data.password)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(customer.customerID), "role": "customer"},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


# ==================== AGENT AUTHENTICATION ====================

@router.post("/agent-register", response_model=AgentRead, status_code=status.HTTP_201_CREATED)
def register_agent(agent_data: AgentCreate, db: Session = Depends(get_db_session)):
    """
    Registers a new support agent account.
    Use specialization='agent' for regular agents or specialization='manager' for managers.
    """
    # Check if agent already exists
    existing_agent = db.query(SupportAgent).filter(SupportAgent.email == agent_data.email).first()
    if existing_agent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create the agent
    manager_service = ManagerService(db)
    new_agent = manager_service.create_agent(
        firstname=agent_data.firstname,
        lastname=agent_data.lastname,
        email=agent_data.email,
        password=agent_data.password,
        specialization=agent_data.specialization,
        is_active=agent_data.isactive
    )
    
    return AgentRead(
        supportagentid=new_agent.supportagentid,
        firstname=new_agent.firstname,
        lastname=new_agent.lastname,
        email=new_agent.email,
        specialization=new_agent.specialization,
        isactive=new_agent.isactive
    )


@router.post("/agent-login", response_model=Token)
def agent_login(login_data: AgentLoginRequest, db: Session = Depends(get_db_session)):
    """Authenticates a support agent and returns a JWT access token."""
    # Find agent by email
    agent = db.query(SupportAgent).filter(SupportAgent.email == login_data.email).first()
    
    if not agent or not agent.isactive:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify password
    if not verify_password(login_data.password, agent.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(agent.supportagentid), "role": "agent"},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


# ==================== MANAGER AUTHENTICATION ====================

@router.post("/manager-login", response_model=Token)
def manager_login(login_data: AgentLoginRequest, db: Session = Depends(get_db_session)):
    """
    Authenticates a manager and returns a JWT access token.
    
    Note: Managers are stored in the SupportAgent table but are identified by
    specific criteria (e.g., a role field, specialization, or separate permissions).
    For this implementation, we'll use a simple check for now.
    """
    # Find agent by email
    agent = db.query(SupportAgent).filter(SupportAgent.email == login_data.email).first()
    
    if not agent or not agent.isactive:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify password
    if not verify_password(login_data.password, agent.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if user has manager privileges
    # For now, we'll check if specialization contains "manager" or similar
    # In production, use a proper RBAC system with a roles table
    is_manager = (
        agent.specialization and 
        ('manager' in agent.specialization.lower() or 'admin' in agent.specialization.lower())
    )
    
    if not is_manager:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions - Manager access required"
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(agent.supportagentid), "role": "manager"},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}