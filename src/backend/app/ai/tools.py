from sqlalchemy.orm import Session
from app.models.sql_models import SupportTicket, Customer
from typing import Dict, Any
from langchain_core.tools import tool
from datetime import datetime

# Global variable to hold the database session (injected from AIService)
_db_session: Session = None

def set_db_session(db: Session):
    """Set the database session for tools to use."""
    global _db_session
    _db_session = db

def _create_db_ticket(customer_id: int, details: Dict) -> SupportTicket:
    """Internal function to create a ticket in the database."""
    if _db_session is None:
        raise RuntimeError("Database session not initialized for tools")
    
    new_ticket = SupportTicket(
        customerid=customer_id,
        issuedescription=details.get("description", "AI-Generated Ticket"),
        status=details.get("status", "Open"),
        createdat=datetime.utcnow()
        # supportagentid will be assigned later by a human agent
    )
    _db_session.add(new_ticket)
    _db_session.commit()
    _db_session.refresh(new_ticket)
    return new_ticket

@tool("create_support_ticket")
def create_support_ticket_tool(customer_id: int, description: str, priority: str = "medium") -> str:
    """
    Creates a new support ticket in the database with details extracted by the AI.
    Requires customer_id, issue description, and a priority level.
    Returns the new ticket ID upon success.
    
    Args:
        customer_id: The ID of the customer creating the ticket
        description: Detailed description of the issue
        priority: Priority level (low, medium, high)
    """
    try:
        details = {
            "description": description,
            "status": "Open",
            "priority": priority
        }
        
        new_ticket = _create_db_ticket(customer_id, details)
        
        return f"SUCCESS: Support ticket created with ID {new_ticket.ticketid}. Issue: {description}"
    except Exception as e:
        return f"ERROR: Failed to create support ticket: {str(e)}"

# Define other tools as needed: lookup_kb, book_appointment_api, etc.