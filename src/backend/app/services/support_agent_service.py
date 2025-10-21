"""
Support Agent Service - Service Delivery and AI Collaboration

Provides functions for:
- Core Ticket Management (Resolution, Communication)
- AI Collaboration (Triage, Escalation)
- Information Retrieval (Tool Execution)
- Data Feedback (AI Correction)
"""

from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional, Dict, Any
from app.models.sql_models import SupportTicket, AIResponse, Customer, SupportAgent


class SupportAgentService:
    def __init__(self, db: Session, agent_id: int):
        self.db = db
        self.agent_id = agent_id

    # ==================== CORE TICKET MANAGEMENT ====================
    
    def get_my_tickets(
        self, 
        skip: int = 0, 
        limit: int = 50,
        status_filter: Optional[str] = None
    ) -> List[SupportTicket]:
        """
        Get all tickets assigned to this agent.
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            status_filter: Optional status to filter by
            
        Returns:
            List of SupportTicket records assigned to this agent
        """
        query = self.db.query(SupportTicket).filter(
            SupportTicket.supportagentid == self.agent_id
        )
        
        if status_filter:
            query = query.filter(SupportTicket.status == status_filter)
        
        return query.order_by(SupportTicket.createdat.desc()).offset(skip).limit(limit).all()

    def get_ticket(self, ticket_id: int) -> Optional[SupportTicket]:
        """Get a specific ticket by ID."""
        return self.db.query(SupportTicket).filter(
            SupportTicket.ticketid == ticket_id
        ).first()

    def update_ticket_status(
        self, 
        ticket_id: int, 
        new_status: str,
        resolution_notes: Optional[str] = None
    ) -> Optional[SupportTicket]:
        """
        Update ticket status and add resolution notes.
        
        Args:
            ticket_id: ID of the ticket to update
            new_status: New status (e.g., 'In Progress', 'Resolved', 'Closed')
            resolution_notes: Optional notes about the resolution
            
        Returns:
            Updated SupportTicket or None if not found
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        
        ticket.status = new_status
        
        # If resolving, set resolved timestamp
        if new_status == 'Resolved' and not ticket.resolvedat:
            ticket.resolvedat = datetime.utcnow()
        
        # Store resolution notes in description (or add a resolution_notes column)
        if resolution_notes:
            if ticket.issuedescription:
                ticket.issuedescription += f"\n\n[RESOLUTION] {resolution_notes}"
            else:
                ticket.issuedescription = f"[RESOLUTION] {resolution_notes}"
        
        self.db.commit()
        self.db.refresh(ticket)
        
        return ticket

    def resolve_ticket(
        self, 
        ticket_id: int, 
        resolution_notes: str
    ) -> Optional[SupportTicket]:
        """
        Mark a ticket as resolved with resolution notes.
        
        Args:
            ticket_id: ID of the ticket to resolve
            resolution_notes: Description of how the issue was resolved
            
        Returns:
            Updated SupportTicket or None if not found
        """
        return self.update_ticket_status(ticket_id, 'Resolved', resolution_notes)

    def add_internal_note(
        self, 
        ticket_id: int, 
        note: str
    ) -> Optional[SupportTicket]:
        """
        Add an internal note to a ticket (visible only to agents).
        
        Args:
            ticket_id: ID of the ticket
            note: Internal note to add
            
        Returns:
            Updated SupportTicket or None if not found
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        
        # Append note with timestamp and agent info
        timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        note_entry = f"\n\n[INTERNAL NOTE - {timestamp} - Agent {self.agent_id}] {note}"
        
        if ticket.issuedescription:
            ticket.issuedescription += note_entry
        else:
            ticket.issuedescription = note_entry
        
        self.db.commit()
        self.db.refresh(ticket)
        
        return ticket

    def communicate_with_customer(
        self, 
        ticket_id: int, 
        message: str
    ) -> Dict[str, Any]:
        """
        Send a message to the customer regarding their ticket.
        
        Note: This is a placeholder. In production, this would integrate with
        a messaging system (email, chat, SMS, etc.)
        
        Args:
            ticket_id: ID of the ticket
            message: Message to send to customer
            
        Returns:
            Dictionary with communication status
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return {"success": False, "error": "Ticket not found"}
        
        # Get customer information
        customer = self.db.query(Customer).filter(
            Customer.customerid == ticket.customerid
        ).first()
        
        if not customer:
            return {"success": False, "error": "Customer not found"}
        
        # In production, integrate with messaging service
        # For now, log the communication attempt
        
        # Add communication log to ticket
        comm_log = f"\n\n[AGENT COMMUNICATION - {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}] {message}"
        if ticket.issuedescription:
            ticket.issuedescription += comm_log
        else:
            ticket.issuedescription = comm_log
        
        self.db.commit()
        
        return {
            "success": True,
            "customer_email": customer.email,
            "message": message,
            "timestamp": datetime.utcnow().isoformat()
        }

    # ==================== AI COLLABORATION ====================
    
    def get_ai_referred_tickets(
        self, 
        skip: int = 0, 
        limit: int = 50
    ) -> List[SupportTicket]:
        """
        Get tickets that have been referred by the AI system for human review.
        
        Returns tickets where is_human_referral is flagged or status indicates AI referral.
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of SupportTicket records referred by AI
        """
        # Query for tickets with specific statuses indicating AI referral
        return self.db.query(SupportTicket).filter(
            SupportTicket.status.in_(['AI Referred', 'Pending Human Review', 'Complex Issue'])
        ).order_by(SupportTicket.createdat.desc()).offset(skip).limit(limit).all()

    def take_over_from_ai(
        self, 
        ticket_id: int
    ) -> Optional[SupportTicket]:
        """
        Take over a ticket that was being handled by AI.
        
        Args:
            ticket_id: ID of the ticket to take over
            
        Returns:
            Updated SupportTicket or None if not found
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        
        # Assign ticket to this agent
        ticket.supportagentid = self.agent_id
        ticket.status = 'In Progress'
        
        # Add note about takeover
        takeover_note = f"\n\n[AGENT TAKEOVER - {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}] Agent {self.agent_id} has taken over from AI system."
        if ticket.issuedescription:
            ticket.issuedescription += takeover_note
        else:
            ticket.issuedescription = takeover_note
        
        self.db.commit()
        self.db.refresh(ticket)
        
        return ticket

    def escalate_to_manager(
        self, 
        ticket_id: int, 
        escalation_reason: str
    ) -> Optional[SupportTicket]:
        """
        Escalate a ticket to manager level.
        
        Args:
            ticket_id: ID of the ticket to escalate
            escalation_reason: Reason for escalation
            
        Returns:
            Updated SupportTicket or None if not found
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return None
        
        ticket.status = 'Escalated'
        
        # Add escalation note
        escalation_note = f"\n\n[ESCALATION - {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} - Agent {self.agent_id}] Reason: {escalation_reason}"
        if ticket.issuedescription:
            ticket.issuedescription += escalation_note
        else:
            ticket.issuedescription = escalation_note
        
        self.db.commit()
        self.db.refresh(ticket)
        
        return ticket

    def request_ai_assistance(
        self, 
        ticket_id: int, 
        query: str
    ) -> Dict[str, Any]:
        """
        Request AI assistance for a specific ticket.
        
        This could invoke the AI system to provide suggestions or information.
        
        Args:
            ticket_id: ID of the ticket
            query: Specific question or request for the AI
            
        Returns:
            Dictionary with AI response
        """
        ticket = self.get_ticket(ticket_id)
        if not ticket:
            return {"success": False, "error": "Ticket not found"}
        
        # In production, invoke the AI system here
        # For now, return a placeholder response
        
        return {
            "success": True,
            "ticket_id": ticket_id,
            "query": query,
            "ai_suggestion": "AI assistance feature will be implemented with LangGraph integration",
            "timestamp": datetime.utcnow().isoformat()
        }

    # ==================== INFORMATION RETRIEVAL ====================
    
    def get_customer_history(self, customer_id: int) -> Dict[str, Any]:
        """
        Retrieve complete customer history including all tickets and interactions.
        
        Args:
            customer_id: ID of the customer
            
        Returns:
            Dictionary containing customer information and ticket history
        """
        customer = self.db.query(Customer).filter(
            Customer.customerid == customer_id
        ).first()
        
        if not customer:
            return {"error": "Customer not found"}
        
        tickets = self.db.query(SupportTicket).filter(
            SupportTicket.customerid == customer_id
        ).order_by(SupportTicket.createdat.desc()).all()
        
        return {
            "customer": {
                "id": customer.customerid,
                "name": f"{customer.firstname} {customer.lastname}",
                "email": customer.email,
                "role": customer.role
            },
            "ticket_history": [
                {
                    "ticket_id": t.ticketid,
                    "issue": t.issuedescription,
                    "status": t.status,
                    "created_at": t.createdat.isoformat() if t.createdat else None,
                    "resolved_at": t.resolvedat.isoformat() if t.resolvedat else None
                }
                for t in tickets
            ],
            "total_tickets": len(tickets),
            "resolved_tickets": len([t for t in tickets if t.status == 'Resolved'])
        }

    def search_knowledge_base(self, query: str) -> List[Dict[str, Any]]:
        """
        Search internal knowledge base for solutions.
        
        Note: This is a placeholder. In production, integrate with a real KB system.
        
        Args:
            query: Search query
            
        Returns:
            List of knowledge base articles
        """
        # Placeholder implementation
        # In production, integrate with Elasticsearch, vector DB, or similar
        
        return [
            {
                "title": "Knowledge Base Integration Pending",
                "content": f"Search results for: {query}",
                "relevance_score": 0.0
            }
        ]

    # ==================== DATA FEEDBACK ====================
    
    def provide_ai_feedback(
        self, 
        ai_response_id: int, 
        feedback_type: str,
        feedback_notes: str,
        corrected_response: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Provide feedback on AI-generated responses for model improvement.
        
        Args:
            ai_response_id: ID of the AIResponse to provide feedback on
            feedback_type: Type of feedback ('correct', 'incorrect', 'needs_improvement')
            feedback_notes: Detailed notes about the feedback
            corrected_response: Optional corrected version of the AI response
            
        Returns:
            Dictionary with feedback status
        """
        ai_response = self.db.query(AIResponse).filter(
            AIResponse.airesponseid == ai_response_id
        ).first()
        
        if not ai_response:
            return {"success": False, "error": "AI Response not found"}
        
        # In production, this would integrate with LangSmith or a feedback system
        # For now, we'll log the feedback
        
        feedback_data = {
            "ai_response_id": ai_response_id,
            "agent_id": self.agent_id,
            "feedback_type": feedback_type,
            "feedback_notes": feedback_notes,
            "corrected_response": corrected_response,
            "original_response": ai_response.generatedText,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Store feedback in a feedback table (would need to create this table)
        # For now, return the feedback data
        
        return {
            "success": True,
            "feedback": feedback_data,
            "message": "Feedback recorded for AI model improvement"
        }

    def correct_ai_response(
        self, 
        ai_response_id: int, 
        corrected_text: str
    ) -> Dict[str, Any]:
        """
        Correct an AI-generated response.
        
        Args:
            ai_response_id: ID of the AIResponse to correct
            corrected_text: The corrected response text
            
        Returns:
            Dictionary with correction status
        """
        return self.provide_ai_feedback(
            ai_response_id,
            feedback_type='corrected',
            feedback_notes='Agent provided corrected response',
            corrected_response=corrected_text
        )

    def rate_ai_response(
        self, 
        ai_response_id: int, 
        rating: int,
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Rate an AI response on a scale (e.g., 1-5).
        
        Args:
            ai_response_id: ID of the AIResponse to rate
            rating: Rating value (1-5)
            notes: Optional notes about the rating
            
        Returns:
            Dictionary with rating status
        """
        if rating < 1 or rating > 5:
            return {"success": False, "error": "Rating must be between 1 and 5"}
        
        feedback_type = 'positive' if rating >= 4 else 'needs_improvement' if rating >= 3 else 'negative'
        feedback_notes = f"Rating: {rating}/5"
        if notes:
            feedback_notes += f" - {notes}"
        
        return self.provide_ai_feedback(
            ai_response_id,
            feedback_type=feedback_type,
            feedback_notes=feedback_notes
        )

    # ==================== AGENT PROFILE ====================
    
    def get_my_profile(self) -> Optional[SupportAgent]:
        """Get the current agent's profile."""
        return self.db.query(SupportAgent).filter(
            SupportAgent.supportagentid == self.agent_id
        ).first()

    def update_my_profile(self, **kwargs) -> Optional[SupportAgent]:
        """
        Update the current agent's profile.
        
        Args:
            **kwargs: Fields to update (firstname, lastname, email, specialization)
            
        Returns:
            Updated SupportAgent or None
        """
        agent = self.get_my_profile()
        if not agent:
            return None
        
        allowed_fields = ['firstname', 'lastname', 'email', 'specialization']
        for key, value in kwargs.items():
            if key in allowed_fields and value is not None:
                setattr(agent, key, value)
        
        self.db.commit()
        self.db.refresh(agent)
        
        return agent
