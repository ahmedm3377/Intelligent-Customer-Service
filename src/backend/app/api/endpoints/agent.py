"""
Support Agent API Endpoints - Service Delivery and AI Collaboration

Provides endpoints for:
- Core Ticket Management (Resolution, Communication)
- AI Collaboration (Triage, Escalation)
- Information Retrieval (Customer History, Knowledge Base)
- Data Feedback (AI Correction, Rating)
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.api.dependencies import get_db_session, get_current_agent_id
from app.services.support_agent_service import SupportAgentService
from app.schemas.pydantic_models import (
    AgentRead, TicketStatusUpdate, TicketEscalation,
    InternalNote, CustomerCommunication, AIAssistanceRequest,
    AIFeedback, AIRating
)

router = APIRouter(prefix="/agent", tags=["Support Agent"])


# ==================== CORE TICKET MANAGEMENT ====================

@router.get("/tickets")
def get_my_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    status_filter: Optional[str] = Query(None),
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Get all tickets assigned to the current agent.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    tickets = agent_service.get_my_tickets(skip=skip, limit=limit, status_filter=status_filter)
    
    return [
        {
            "ticketID": ticket.ticketid,
            "customerID": ticket.customerid,
            "issueDescription": ticket.issuedescription,
            "status": ticket.status,
            "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
            "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
        }
        for ticket in tickets
    ]


@router.get("/tickets/{ticket_id}")
def get_ticket(
    ticket_id: int,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Get details of a specific ticket.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    ticket = agent_service.get_ticket(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "customerID": ticket.customerid,
        "supportAgentID": ticket.supportagentid,
        "issueDescription": ticket.issuedescription,
        "status": ticket.status,
        "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
        "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
    }


@router.put("/tickets/{ticket_id}/status")
def update_ticket_status(
    ticket_id: int,
    status_update: TicketStatusUpdate,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Update ticket status and optionally add resolution notes.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    ticket = agent_service.update_ticket_status(
        ticket_id=ticket_id,
        new_status=status_update.status,
        resolution_notes=status_update.resolution_notes
    )
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "status": ticket.status,
        "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None,
        "message": "Ticket status updated successfully"
    }


@router.post("/tickets/{ticket_id}/resolve")
def resolve_ticket(
    ticket_id: int,
    status_update: TicketStatusUpdate,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Mark a ticket as resolved with resolution notes.
    Requires agent authentication.
    """
    if not status_update.resolution_notes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resolution notes are required when resolving a ticket"
        )
    
    agent_service = SupportAgentService(db, agent_id)
    
    ticket = agent_service.resolve_ticket(
        ticket_id=ticket_id,
        resolution_notes=status_update.resolution_notes
    )
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "status": ticket.status,
        "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None,
        "message": "Ticket resolved successfully"
    }


@router.post("/tickets/{ticket_id}/notes")
def add_internal_note(
    ticket_id: int,
    note_data: InternalNote,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Add an internal note to a ticket (visible only to agents).
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    ticket = agent_service.add_internal_note(
        ticket_id=ticket_id,
        note=note_data.note
    )
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "message": "Internal note added successfully"
    }


@router.post("/tickets/{ticket_id}/communicate")
def communicate_with_customer(
    ticket_id: int,
    communication: CustomerCommunication,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Send a message to the customer regarding their ticket.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    result = agent_service.communicate_with_customer(
        ticket_id=ticket_id,
        message=communication.message
    )
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error", "Failed to send communication")
        )
    
    return result


# ==================== AI COLLABORATION ====================

@router.get("/tickets/ai-referred")
def get_ai_referred_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Get tickets that have been referred by the AI system for human review.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    tickets = agent_service.get_ai_referred_tickets(skip=skip, limit=limit)
    
    return [
        {
            "ticketID": ticket.ticketid,
            "customerID": ticket.customerid,
            "issueDescription": ticket.issuedescription,
            "status": ticket.status,
            "createdAt": ticket.createdat.isoformat() if ticket.createdat else None
        }
        for ticket in tickets
    ]


@router.post("/tickets/{ticket_id}/takeover")
def take_over_from_ai(
    ticket_id: int,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Take over a ticket that was being handled by AI.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    ticket = agent_service.take_over_from_ai(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "supportAgentID": ticket.supportagentid,
        "status": ticket.status,
        "message": f"Agent {agent_id} has taken over ticket {ticket_id}"
    }


@router.post("/tickets/{ticket_id}/escalate")
def escalate_to_manager(
    ticket_id: int,
    escalation: TicketEscalation,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Escalate a ticket to manager level.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    ticket = agent_service.escalate_to_manager(
        ticket_id=ticket_id,
        escalation_reason=escalation.escalation_reason
    )
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "status": ticket.status,
        "message": f"Ticket {ticket_id} escalated to manager"
    }


@router.post("/tickets/{ticket_id}/ai-assist")
def request_ai_assistance(
    ticket_id: int,
    assistance_request: AIAssistanceRequest,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Request AI assistance for a specific ticket.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    result = agent_service.request_ai_assistance(
        ticket_id=ticket_id,
        query=assistance_request.query
    )
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error", "Failed to get AI assistance")
        )
    
    return result


# ==================== INFORMATION RETRIEVAL ====================

@router.get("/customers/{customer_id}/history")
def get_customer_history(
    customer_id: int,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Retrieve complete customer history including all tickets and interactions.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    history = agent_service.get_customer_history(customer_id)
    
    if "error" in history:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=history["error"]
        )
    
    return history


@router.get("/knowledge-base/search")
def search_knowledge_base(
    query: str = Query(..., min_length=3),
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Search internal knowledge base for solutions.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    results = agent_service.search_knowledge_base(query)
    
    return {
        "query": query,
        "results": results
    }


# ==================== DATA FEEDBACK ====================

@router.post("/ai-responses/{ai_response_id}/feedback")
def provide_ai_feedback(
    ai_response_id: int,
    feedback: AIFeedback,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Provide feedback on AI-generated responses for model improvement.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    result = agent_service.provide_ai_feedback(
        ai_response_id=ai_response_id,
        feedback_type=feedback.feedback_type,
        feedback_notes=feedback.feedback_notes,
        corrected_response=feedback.corrected_response
    )
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error", "Failed to provide feedback")
        )
    
    return result


@router.post("/ai-responses/{ai_response_id}/correct")
def correct_ai_response(
    ai_response_id: int,
    feedback: AIFeedback,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Correct an AI-generated response.
    Requires agent authentication and corrected_response in feedback.
    """
    if not feedback.corrected_response:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="corrected_response is required for correction"
        )
    
    agent_service = SupportAgentService(db, agent_id)
    
    result = agent_service.correct_ai_response(
        ai_response_id=ai_response_id,
        corrected_text=feedback.corrected_response
    )
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error", "Failed to correct AI response")
        )
    
    return result


@router.post("/ai-responses/{ai_response_id}/rate")
def rate_ai_response(
    ai_response_id: int,
    rating: AIRating,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Rate an AI response on a scale of 1-5.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    result = agent_service.rate_ai_response(
        ai_response_id=ai_response_id,
        rating=rating.rating,
        notes=rating.notes
    )
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error", "Failed to rate AI response")
        )
    
    return result


# ==================== AGENT PROFILE ====================

@router.get("/profile", response_model=AgentRead)
def get_my_profile(
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Get the current agent's profile.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    agent = agent_service.get_my_profile()
    
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent profile not found"
        )
    
    return AgentRead(
        supportagentid=agent.supportagentid,
        firstname=agent.firstname,
        lastname=agent.lastname,
        email=agent.email,
        specialization=agent.specialization,
        isactive=agent.isactive
    )


@router.put("/profile")
def update_my_profile(
    profile_update: dict,
    agent_id: int = Depends(get_current_agent_id),
    db: Session = Depends(get_db_session)
):
    """
    Update the current agent's profile.
    Requires agent authentication.
    """
    agent_service = SupportAgentService(db, agent_id)
    
    agent = agent_service.update_my_profile(**profile_update)
    
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent profile not found"
        )
    
    return {
        "supportAgentID": agent.supportagentid,
        "firstname": agent.firstname,
        "lastname": agent.lastname,
        "email": agent.email,
        "specialization": agent.specialization,
        "message": "Profile updated successfully"
    }
