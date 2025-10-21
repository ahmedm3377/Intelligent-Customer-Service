from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# --- Auth/User Schemas ---

class CustomerCreate(BaseModel):
    email: EmailStr
    password: str
    firstName: str
    lastName: str

class CustomerRead(BaseModel):
    customerID: int = Field(..., alias='customerID')  # Customer model uses camelCase
    email: EmailStr
    firstName: str = Field(..., alias='firstName')
    lastName: Optional[str] = Field(None, alias='lastName')
    phone: Optional[str] = None
    
    class Config:
        from_attributes = True
        populate_by_name = True

class Token(BaseModel):
    access_token: str
    token_type: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# --- Ticket Schemas ---

class TicketCreate(BaseModel):
    issueDescription: str
    # customerID is inferred from JWT

class TicketRead(BaseModel):
    ticketID: int = Field(..., alias='ticketid')
    issueDescription: str = Field(..., alias='issuedescription')
    status: str
    createdAt: datetime = Field(..., alias='createdat')
    customerID: int = Field(..., alias='customerid')
    supportAgentID: Optional[int] = Field(None, alias='supportagentid')
    resolvedAt: Optional[datetime] = Field(None, alias='resolvedat')
    
    class Config:
        from_attributes = True
        populate_by_name = True  # Allows using either the field name or alias


# --- Support Agent Schemas ---

class AgentCreate(BaseModel):
    """Schema for creating a new support agent."""
    firstname: str
    lastname: str
    email: EmailStr
    password: str
    specialization: Optional[str] = None
    isactive: bool = True


class AgentUpdate(BaseModel):
    """Schema for updating a support agent."""
    firstname: Optional[str] = None
    lastname: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    specialization: Optional[str] = None
    isactive: Optional[bool] = None


class AgentRead(BaseModel):
    """Schema for reading support agent information."""
    supportagentid: int
    firstname: str
    lastname: str
    email: EmailStr
    specialization: Optional[str] = None
    isactive: bool

    class Config:
        from_attributes = True


class AgentLoginRequest(BaseModel):
    """Schema for agent login."""
    email: EmailStr
    password: str


# --- Ticket Management Schemas ---

class TicketStatusUpdate(BaseModel):
    """Schema for updating ticket status."""
    status: str
    resolution_notes: Optional[str] = None


class TicketEscalation(BaseModel):
    """Schema for escalating a ticket."""
    escalation_reason: str


class InternalNote(BaseModel):
    """Schema for adding internal notes to tickets."""
    note: str


class CustomerCommunication(BaseModel):
    """Schema for communicating with customers."""
    message: str


class AIAssistanceRequest(BaseModel):
    """Schema for requesting AI assistance."""
    query: str


# --- AI Feedback Schemas ---

class AIFeedback(BaseModel):
    """Schema for providing feedback on AI responses."""
    feedback_type: str  # 'correct', 'incorrect', 'needs_improvement'
    feedback_notes: str
    corrected_response: Optional[str] = None


class AIRating(BaseModel):
    """Schema for rating AI responses."""
    rating: int  # 1-5
    notes: Optional[str] = None


# --- Reporting Schemas ---

class PerformanceMetricsRequest(BaseModel):
    """Schema for requesting performance metrics."""
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class PerformanceMetricsResponse(BaseModel):
    """Schema for performance metrics response."""
    period: dict
    ticket_metrics: dict
    agent_metrics: dict
    ai_metrics: dict


class AgentPerformanceResponse(BaseModel):
    """Schema for agent performance response."""
    agent: dict
    period: dict
    metrics: dict


# --- System Configuration Schemas ---

class ToolConfiguration(BaseModel):
    """Schema for tool configuration."""
    tool_name: str
    config: dict


class ToolToggle(BaseModel):
    """Schema for enabling/disabling tools."""
    tool_name: str