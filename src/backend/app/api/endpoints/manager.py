"""
Manager API Endpoints - System Administration and Oversight

Provides endpoints for:
- User & Access Management (Agent CRUD, Permissions)
- Ticket Oversight (Escalation, Review)
- System Configuration (Tool Management)
- Performance & Reporting (Metrics, KPIs)
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.api.dependencies import get_db_session, get_current_manager_id
from app.services.manager_service import ManagerService
from app.schemas.pydantic_models import (
    AgentCreate, AgentUpdate, AgentRead,
    TicketRead, PerformanceMetricsRequest,
    ToolConfiguration, ToolToggle
)

router = APIRouter(prefix="/manager", tags=["Manager"])


# ==================== USER & ACCESS MANAGEMENT ====================

@router.post("/agents", response_model=AgentRead, status_code=status.HTTP_201_CREATED)
def create_agent(
    agent_data: AgentCreate,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Create a new support agent profile.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    try:
        agent = manager_service.create_agent(
            firstname=agent_data.firstname,
            lastname=agent_data.lastname,
            email=agent_data.email,
            password=agent_data.password,
            specialization=agent_data.specialization,
            is_active=agent_data.isactive
        )
        
        return AgentRead(
            supportagentid=agent.supportagentid,
            firstname=agent.firstname,
            lastname=agent.lastname,
            email=agent.email,
            specialization=agent.specialization,
            isactive=agent.isactive
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create agent: {str(e)}"
        )


@router.get("/agents/{agent_id}", response_model=AgentRead)
def get_agent(
    agent_id: int,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Retrieve a specific support agent by ID.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    agent = manager_service.get_agent(agent_id)
    
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Agent with ID {agent_id} not found"
        )
    
    return AgentRead(
        supportagentid=agent.supportagentid,
        firstname=agent.firstname,
        lastname=agent.lastname,
        email=agent.email,
        specialization=agent.specialization,
        isactive=agent.isactive
    )


@router.get("/agents", response_model=List[AgentRead])
def get_all_agents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    active_only: bool = Query(False),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Retrieve all support agents with pagination.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    agents = manager_service.get_all_agents(skip=skip, limit=limit, active_only=active_only)
    
    return [
        AgentRead(
            supportagentid=agent.supportagentid,
            firstname=agent.firstname,
            lastname=agent.lastname,
            email=agent.email,
            specialization=agent.specialization,
            isactive=agent.isactive
        )
        for agent in agents
    ]


@router.put("/agents/{agent_id}", response_model=AgentRead)
def update_agent(
    agent_id: int,
    agent_data: AgentUpdate,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Update support agent profile.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    # Only include fields that were provided
    update_data = agent_data.model_dump(exclude_unset=True)
    
    agent = manager_service.update_agent(agent_id, **update_data)
    
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Agent with ID {agent_id} not found"
        )
    
    return AgentRead(
        supportagentid=agent.supportagentid,
        firstname=agent.firstname,
        lastname=agent.lastname,
        email=agent.email,
        specialization=agent.specialization,
        isactive=agent.isactive
    )


@router.delete("/agents/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(
    agent_id: int,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Delete (deactivate) a support agent.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    success = manager_service.delete_agent(agent_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Agent with ID {agent_id} not found"
        )
    
    return None


# ==================== TICKET OVERSIGHT ====================

@router.get("/customers")
def get_all_customers(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Get all customers in the system.
    Useful for viewing customer list and accessing their tickets.
    Requires manager authentication.
    """
    from app.models.sql_models import Customer
    
    customers = db.query(Customer).offset(skip).limit(limit).all()
    
    return [
        {
            "customerID": customer.customerID,
            "firstName": customer.firstName,
            "lastName": customer.lastName,
            "email": customer.email,
            "phone": customer.phone,
            "address": customer.address
        }
        for customer in customers
    ]


@router.get("/tickets/escalated")
def get_escalated_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Retrieve tickets that have been escalated or need manager attention.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    tickets = manager_service.get_escalated_tickets(skip=skip, limit=limit)
    
    return [
        {
            "ticketID": ticket.ticketid,
            "customerID": ticket.customerid,
            "supportAgentID": ticket.supportagentid,
            "issueDescription": ticket.issuedescription,
            "status": ticket.status,
            "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
            "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
        }
        for ticket in tickets
    ]


@router.get("/tickets")
def get_all_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    status_filter: Optional[str] = Query(None),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Access and review all support tickets.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    tickets = manager_service.get_all_tickets(skip=skip, limit=limit, status_filter=status_filter)
    
    return [
        {
            "ticketID": ticket.ticketid,
            "customerID": ticket.customerid,
            "supportAgentID": ticket.supportagentid,
            "issueDescription": ticket.issuedescription,
            "status": ticket.status,
            "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
            "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
        }
        for ticket in tickets
    ]


@router.get("/tickets/{ticket_id}")
def get_ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Get detailed information about a specific ticket.
    Managers can view any ticket for oversight purposes.
    Requires manager authentication.
    """
    from app.models.sql_models import SupportTicket, Customer, SupportAgent, AIResponse, Attachment
    
    # Query the ticket with relationships
    ticket = db.query(SupportTicket).filter(SupportTicket.ticketid == ticket_id).first()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    # Get customer information
    customer = db.query(Customer).filter(Customer.customerID == ticket.customerid).first()
    
    # Get agent information if assigned
    agent = None
    if ticket.supportagentid:
        agent = db.query(SupportAgent).filter(
            SupportAgent.supportagentid == ticket.supportagentid
        ).first()
    
    # Get AI responses for this ticket
    ai_responses = db.query(AIResponse).filter(
        AIResponse.ticketID == ticket_id
    ).order_by(AIResponse.timestamp.desc()).all()
    
    # Get attachments for this ticket
    attachments = db.query(Attachment).filter(
        Attachment.ticketID == ticket_id
    ).all()
    
    # Build response
    return {
        "ticket": {
            "ticketID": ticket.ticketid,
            "customerID": ticket.customerid,
            "supportAgentID": ticket.supportagentid,
            "issueDescription": ticket.issuedescription,
            "status": ticket.status,
            "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
            "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
        },
        "customer": {
            "customerID": customer.customerID,
            "firstName": customer.firstName,
            "lastName": customer.lastName,
            "email": customer.email,
            "phone": customer.phone
        } if customer else None,
        "agent": {
            "supportagentid": agent.supportagentid,
            "firstname": agent.firstname,
            "lastname": agent.lastname,
            "email": agent.email,
            "specialization": agent.specialization
        } if agent else None,
        "aiResponses": [
            {
                "responseID": resp.responseID,
                "generatedText": resp.generatedText,
                "confidenceScore": resp.confidenceScore,
                "timestamp": resp.timestamp.isoformat() if resp.timestamp else None
            }
            for resp in ai_responses
        ],
        "attachments": [
            {
                "attachmentID": att.attachmentID,
                "fileType": att.fileType,
                "filePath": att.filePath,
                "transcriptionText": att.transcriptionText
            }
            for att in attachments
        ]
    }


@router.get("/customers/{customer_id}/tickets")
def get_customer_tickets(
    customer_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    status_filter: Optional[str] = Query(None),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Get all tickets for a specific customer.
    Managers can view any customer's tickets for oversight purposes.
    Requires manager authentication.
    """
    from app.models.sql_models import SupportTicket, Customer
    
    # Verify customer exists
    customer = db.query(Customer).filter(Customer.customerID == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {customer_id} not found"
        )
    
    # Query tickets for this customer
    query = db.query(SupportTicket).filter(SupportTicket.customerid == customer_id)
    
    # Apply status filter if provided
    if status_filter:
        query = query.filter(SupportTicket.status == status_filter)
    
    # Apply pagination
    tickets = query.offset(skip).limit(limit).all()
    
    return {
        "customer": {
            "customerID": customer.customerID,
            "firstName": customer.firstName,
            "lastName": customer.lastName,
            "email": customer.email
        },
        "tickets": [
            {
                "ticketID": ticket.ticketid,
                "customerID": ticket.customerid,
                "supportAgentID": ticket.supportagentid,
                "issueDescription": ticket.issuedescription,
                "status": ticket.status,
                "createdAt": ticket.createdat.isoformat() if ticket.createdat else None,
                "resolvedAt": ticket.resolvedat.isoformat() if ticket.resolvedat else None
            }
            for ticket in tickets
        ],
        "total": len(tickets)
    }


@router.get("/ai-responses")
def review_ai_responses(
    ticket_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Access AIResponse logs for quality assurance and training.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    ai_responses = manager_service.review_ai_responses(ticket_id=ticket_id, skip=skip, limit=limit)
    
    return [
        {
            "aiResponseID": resp.airesponseid,
            "ticketID": resp.ticketID,
            "generatedText": resp.generatedText,
            "confidenceScore": resp.confidenceScore,
            "timestamp": resp.timestamp.isoformat() if resp.timestamp else None
        }
        for resp in ai_responses
    ]


@router.post("/tickets/{ticket_id}/assign/{agent_id}")
def assign_ticket_to_agent(
    ticket_id: int,
    agent_id: int,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Assign or reassign a ticket to a specific agent.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    ticket = manager_service.assign_ticket_to_agent(ticket_id, agent_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    return {
        "ticketID": ticket.ticketid,
        "supportAgentID": ticket.supportagentid,
        "status": ticket.status,
        "message": f"Ticket {ticket_id} assigned to agent {agent_id}"
    }


# ==================== SYSTEM CONFIGURATION ====================

@router.post("/tools/configure")
def configure_tool(
    tool_config: ToolConfiguration,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Configure external tools used by LangChain/LangGraph agents.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    success = manager_service.configure_tool(
        tool_name=tool_config.tool_name,
        config=tool_config.config
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to configure tool: {tool_config.tool_name}"
        )
    
    return {
        "success": True,
        "tool_name": tool_config.tool_name,
        "message": "Tool configured successfully"
    }


@router.post("/tools/enable")
def enable_tool(
    tool_toggle: ToolToggle,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Enable a specific tool for agent use.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    success = manager_service.enable_tool(tool_toggle.tool_name)
    
    return {
        "success": success,
        "tool_name": tool_toggle.tool_name,
        "enabled": True
    }


@router.post("/tools/disable")
def disable_tool(
    tool_toggle: ToolToggle,
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Disable a specific tool for agent use.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    
    success = manager_service.disable_tool(tool_toggle.tool_name)
    
    return {
        "success": success,
        "tool_name": tool_toggle.tool_name,
        "enabled": False
    }


# ==================== PERFORMANCE & REPORTING ====================

@router.get("/metrics")
def get_performance_metrics(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Generate comprehensive performance metrics and KPIs.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    metrics = manager_service.get_performance_metrics(start_date=start_date, end_date=end_date)
    
    return metrics


@router.get("/metrics/agent/{agent_id}")
def get_agent_performance(
    agent_id: int,
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db_session),
    manager_id: int = Depends(get_current_manager_id)
):
    """
    Get performance metrics for a specific agent.
    Requires manager authentication.
    """
    manager_service = ManagerService(db)
    performance = manager_service.get_agent_performance(
        agent_id=agent_id,
        start_date=start_date,
        end_date=end_date
    )
    
    if "error" in performance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=performance["error"]
        )
    
    return performance
