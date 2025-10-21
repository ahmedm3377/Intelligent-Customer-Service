from sqlalchemy.orm import Session
from typing import List

from app.models.sql_models import SupportTicket
from app.schemas.pydantic_models import TicketCreate

class TicketService:
    """
    Handles all business logic and CRUD operations for support tickets.
    """
    def __init__(self, db: Session):
        self.db = db

    def create_ticket(self, customer_id: int, ticket_data: TicketCreate) -> SupportTicket:
        """
        Creates a new support ticket linked to the given customer ID.
        """
        db_ticket = SupportTicket(
            customerid=customer_id,
            issuedescription=ticket_data.issueDescription,
            status="Open"  # Default status
        )

        self.db.add(db_ticket)
        self.db.commit()
        self.db.refresh(db_ticket)
        return db_ticket

    def get_tickets_by_customer(self, customer_id: int) -> List[SupportTicket]:
        """
        Retrieves all support tickets submitted by a specific customer.
        """
        return (
            self.db.query(SupportTicket)
            .filter(SupportTicket.customerid == customer_id)
            .order_by(SupportTicket.createdat.desc())
            .all()
        )

    def get_ticket_by_id(self, ticket_id: int) -> SupportTicket:
        """
        Retrieves a specific ticket by ID.
        """
        return (
            self.db.query(SupportTicket)
            .filter(SupportTicket.ticketid == ticket_id)
            .first()
        )

    def update_ticket(self, ticket_id: int, ticket_data: TicketCreate) -> SupportTicket:
        """
        Updates a ticket's issue description.
        """
        ticket = self.get_ticket_by_id(ticket_id)
        if ticket:
            ticket.issuedescription = ticket_data.issueDescription
            self.db.commit()
            self.db.refresh(ticket)
        return ticket

    def update_ticket_status(self, ticket_id: int, new_status: str) -> SupportTicket:
        """
        Updates a ticket's status.
        """
        ticket = self.get_ticket_by_id(ticket_id)
        if ticket:
            ticket.status = new_status
            self.db.commit()
            self.db.refresh(ticket)
        return ticket

    def assign_agent_to_ticket(self, ticket_id: int, agent_id: int) -> SupportTicket:
        """
        Assigns an agent to a ticket.
        """
        ticket = self.get_ticket_by_id(ticket_id)
        if ticket:
            ticket.supportagentid = agent_id
            ticket.status = "Assigned"
            self.db.commit()
            self.db.refresh(ticket)
        return ticket