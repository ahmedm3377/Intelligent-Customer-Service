from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.api.dependencies import get_db_session, get_current_customer_id, get_current_user
from app.schemas.pydantic_models import TicketCreate, TicketRead
from app.services.ticket_service import TicketService

router = APIRouter(prefix="/tickets", tags=["Customer Tickets"])

@router.post("/", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def create_ticket_from_form(
    ticket_data: TicketCreate,
    customer_id: int = Depends(get_current_customer_id),
    db: Session = Depends(get_db_session)
):
    """
    Allows an authenticated customer to create a new ticket using a standard form.
    The customer_id is automatically attached from the JWT.
    """
    ticket_service = TicketService(db)
    new_ticket = ticket_service.create_ticket(customer_id, ticket_data)
    return new_ticket

@router.get("/", response_model=List[TicketRead])
def get_customer_tickets(
    customer_id: int = Depends(get_current_customer_id),
    db: Session = Depends(get_db_session)
):
    """Retrieves all tickets submitted by the authenticated customer."""
    ticket_service = TicketService(db)
    tickets = ticket_service.get_tickets_by_customer(customer_id)
    return tickets


@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket_by_id(
    ticket_id: int,
    user_info: tuple[str, int] = Depends(get_current_user),
    db: Session = Depends(get_db_session)
):
    """
    Retrieves a specific ticket by ID.
    - Customers: Can only view their own tickets
    - Agents: Can view all tickets
    - Managers: Can view all tickets
    """
    role, user_id = user_info
    ticket_service = TicketService(db)
    ticket = ticket_service.get_ticket_by_id(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    # Verify access permissions
    if role == "customer":
        # Customers can only view their own tickets
        if ticket.customerid != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this ticket"
            )
    # Agents and managers can view all tickets (no additional check needed)
    
    return ticket


@router.put("/{ticket_id}", response_model=TicketRead)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketCreate,
    customer_id: int = Depends(get_current_customer_id),
    db: Session = Depends(get_db_session)
):
    """
    Updates a specific ticket's issue description.
    Ensures the ticket belongs to the authenticated customer.
    Only allows updating if ticket is still 'Open' or 'In Progress'.
    """
    ticket_service = TicketService(db)
    ticket = ticket_service.get_ticket_by_id(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    # Verify the ticket belongs to the authenticated customer
    if ticket.customerid != customer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this ticket"
        )
    
    # Only allow updates for open or in-progress tickets
    if ticket.status not in ["Open", "In Progress"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot update ticket with status '{ticket.status}'. Only 'Open' or 'In Progress' tickets can be updated."
        )
    
    updated_ticket = ticket_service.update_ticket(ticket_id, ticket_data)
    return updated_ticket