from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.config import settings
from app.models.sql_models import Customer, SupportAgent

# OAuth2 schemes for different user types
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")
oauth2_agent_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/agent-login")
oauth2_manager_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/manager-login")

def get_current_customer_id(token: str = Depends(oauth2_scheme)) -> int:
    """
    Decodes the JWT token and extracts the customerID (subject 'sub').
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        
        customer_id_str: str = payload.get("sub") 
        if customer_id_str is None:
            raise credentials_exception
        
        # Verify it's a customer role
        role = payload.get("role")
        if role != "customer":
            raise credentials_exception
        
        customer_id = int(customer_id_str)
    except (JWTError, ValueError):
        raise credentials_exception
    
    return customer_id


def get_current_agent_id(token: str = Depends(oauth2_agent_scheme)) -> int:
    """
    Decodes the JWT token and extracts the support agent ID.
    Verifies the user has an 'agent' role.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials - Agent access required",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        
        agent_id_str: str = payload.get("sub")
        if agent_id_str is None:
            raise credentials_exception
        
        # Verify it's an agent role
        role = payload.get("role")
        if role != "agent":
            raise credentials_exception
        
        agent_id = int(agent_id_str)
    except (JWTError, ValueError):
        raise credentials_exception
    
    return agent_id


def get_current_manager_id(token: str = Depends(oauth2_manager_scheme)) -> int:
    """
    Decodes the JWT token and extracts the manager/agent ID.
    Verifies the user has a 'manager' role.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials - Manager access required",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        
        manager_id_str: str = payload.get("sub")
        if manager_id_str is None:
            raise credentials_exception
        
        # Verify it's a manager role
        role = payload.get("role")
        if role != "manager":
            raise credentials_exception
        
        manager_id = int(manager_id_str)
    except (JWTError, ValueError):
        raise credentials_exception
    
    return manager_id


def get_current_agent(
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db)
) -> SupportAgent:
    """
    Retrieve the current authenticated agent from the database.
    """
    agent = db.query(SupportAgent).filter(
        SupportAgent.supportagentid == agent_id
    ).first()
    
    if not agent or not agent.isactive:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Agent not found or inactive"
        )
    
    return agent


def get_current_manager(
    manager_id: int = Depends(get_current_manager_id),
    db: Session = Depends(get_db)
) -> SupportAgent:
    """
    Retrieve the current authenticated manager from the database.
    Managers are stored in the SupportAgent table with elevated permissions.
    """
    manager = db.query(SupportAgent).filter(
        SupportAgent.supportagentid == manager_id
    ).first()
    
    if not manager or not manager.isactive:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Manager not found or inactive"
        )
    
    return manager


def get_current_user(token: str = Depends(oauth2_scheme)) -> tuple[str, int]:
    """
    Decodes the JWT token and returns (role, user_id).
    Accepts tokens from customers, agents, or managers.
    Returns tuple of (role: str, user_id: int)
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        
        user_id_str: str = payload.get("sub")
        role: str = payload.get("role")
        
        if user_id_str is None or role is None:
            raise credentials_exception
        
        # Verify it's a valid role
        if role not in ["customer", "agent", "manager"]:
            raise credentials_exception
        
        user_id = int(user_id_str)
        return (role, user_id)
    except (JWTError, ValueError):
        raise credentials_exception


def get_db_session():
    """Dependency that yields a new database session."""
    yield from get_db()