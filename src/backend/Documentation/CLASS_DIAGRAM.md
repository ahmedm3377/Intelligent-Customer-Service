# Class Diagram - Customer Support System

**Project:** ShopEase Customer Support System  
**Date:** October 20, 2025  
**Version:** 1.0.0

---

## Table of Contents
1. [UML Class Diagram](#uml-class-diagram)
2. [Class Descriptions](#class-descriptions)
3. [Relationships](#relationships)
4. [Database Models (SQLAlchemy)](#database-models-sqlalchemy)
5. [Pydantic Schemas](#pydantic-schemas)
6. [Service Classes](#service-classes)
7. [AI/LangGraph Classes](#ailangGraph-classes)

---

## 1. UML Class Diagram

### Complete System Class Diagram (PlantUML Format)

```plantuml
@startuml Customer Support System - Class Diagram

' ===== DATABASE MODELS (SQLAlchemy) =====

package "Database Models (SQLAlchemy ORM)" {
    
    class Customer {
        - customerid: int <<PK>>
        - name: str
        - email: str <<unique>>
        - password: str
        - createdat: datetime
        --
        + __init__()
        + __repr__()
    }
    
    class SupportAgent {
        - agentid: int <<PK>>
        - name: str
        - email: str <<unique>>
        - password: str
        - specialization: str
        - createdat: datetime
        --
        + __init__()
        + __repr__()
    }
    
    class Manager {
        - managerid: int <<PK>>
        - name: str
        - email: str <<unique>>
        - password: str
        - department: str
        - createdat: datetime
        --
        + __init__()
        + __repr__()
    }
    
    class SupportTicket {
        - ticketid: int <<PK>>
        - customerid: int <<FK>>
        - issuedescription: str
        - status: str
        - priority: str
        - createdat: datetime
        - resolvedat: datetime
        - supportagentid: int <<FK>>
        --
        + __init__()
        + __repr__()
    }
    
    class AIResponse {
        - responseid: int <<PK>>
        - ticketid: int <<FK>>
        - generatedtext: str
        - confidencescore: float
        - timestamp: datetime
        --
        + __init__()
        + __repr__()
    }
}

' ===== PYDANTIC SCHEMAS =====

package "Pydantic Schemas (API DTOs)" {
    
    class CustomerCreate {
        + name: str
        + email: EmailStr
        + password: str
        --
        + validate_password()
    }
    
    class CustomerRead {
        + customerID: int
        + name: str
        + email: str
        --
        + Config: class
    }
    
    class CustomerLogin {
        + email: EmailStr
        + password: str
    }
    
    class Token {
        + access_token: str
        + token_type: str
        + user: Union[CustomerRead, AgentRead, ManagerRead]
    }
    
    class TicketCreate {
        + issueDescription: str
        + priority: str = "Medium"
        --
        + validate_priority()
    }
    
    class TicketRead {
        + ticketID: int
        + customerID: int
        + issueDescription: str
        + status: str
        + priority: str
        + createdAt: datetime
        + resolvedAt: datetime | None
        + supportAgentID: int | None
        --
        + Config: class
    }
    
    class TicketUpdate {
        + status: str | None
        + priority: str | None
        + supportAgentID: int | None
    }
    
    class AgentRead {
        + agentID: int
        + name: str
        + email: str
        + specialization: str
        --
        + Config: class
    }
    
    class ManagerRead {
        + managerID: int
        + name: str
        + email: str
        + department: str
        --
        + Config: class
    }
    
    class MultimodalInput {
        + message_text: str
        + conversation_id: int | None
        + attachment_id: int | None
    }
    
    class AIOutput {
        + response_text: str
        + action_taken: str
        + is_complete: bool
    }
}

' ===== SERVICE LAYER =====

package "Service Layer (Business Logic)" {
    
    class UserService {
        - db: Session
        --
        + __init__(db: Session)
        + create_customer(customer: CustomerCreate): Customer
        + get_customer_by_email(email: str): Customer | None
        + authenticate_customer(email: str, password: str): Customer | None
        + get_agent_by_email(email: str): SupportAgent | None
        + authenticate_agent(email: str, password: str): SupportAgent | None
        + get_manager_by_email(email: str): Manager | None
        + authenticate_manager(email: str, password: str): Manager | None
    }
    
    class TicketService {
        - db: Session
        --
        + __init__(db: Session)
        + create_ticket(customer_id: int, details: TicketCreate): SupportTicket
        + get_tickets_by_customer(customer_id: int): List[SupportTicket]
        + get_ticket_by_id(ticket_id: int): SupportTicket | None
        + get_all_tickets(filters: dict): List[SupportTicket]
        + assign_agent_to_ticket(ticket_id: int, agent_id: int): SupportTicket
        + update_ticket(ticket_id: int, updates: TicketUpdate): SupportTicket
        + resolve_ticket(ticket_id: int): SupportTicket
    }
    
    class AIService {
        - db: Session
        --
        + __init__(db: Session)
        + run_ai_conversation(customer_id: int, input: MultimodalInput): AIOutput
        + log_ai_response(ticket_id: int, text: str, score: float): AIResponse
    }
}

' ===== SECURITY & AUTH =====

package "Security (Authentication & Authorization)" {
    
    class SecurityUtils <<utility>> {
        {static} + verify_password(plain: str, hashed: str): bool
        {static} + get_password_hash(password: str): str
        {static} + create_access_token(data: dict, expires: timedelta): str
        {static} + decode_access_token(token: str): dict
    }
    
    class Dependencies <<utility>> {
        {static} + get_db_session(): Session
        {static} + get_current_customer_id(token: str): int
        {static} + get_current_agent_id(token: str): int
        {static} + get_current_manager_id(token: str): int
        {static} + get_current_user(token: str): tuple[str, int]
    }
}

' ===== AI/LANGGRAPH COMPONENTS =====

package "AI Components (LangGraph Workflow)" {
    
    class AgentState <<TypedDict>> {
        + messages: List[BaseMessage]
        + customer_id: int
        + intent: str
        + ticket_details: dict
        + action_taken: str
    }
    
    class LangGraphWorkflow {
        - llm: ChatOpenAI
        - workflow: StateGraph
        --
        + __init__()
        + pre_process_input(state: AgentState): dict
        + goal_classifier(state: AgentState): dict
        + ticket_creation_agent(state: AgentState): dict
        + general_chat_node(state: AgentState): dict
        + refer_to_human_node(state: AgentState): dict
        + route_intent(state: AgentState): str
        + compile(): CompiledGraph
    }
    
    class AITools {
        {static} - _db_session: Session
        --
        {static} + set_db_session(db: Session): void
        {static} + create_support_ticket_tool(customer_id: int, description: str, priority: str): str
    }
}

' ===== API ENDPOINTS =====

package "API Endpoints (FastAPI Routes)" {
    
    class AuthEndpoints <<router>> {
        + register_customer(data: CustomerCreate): CustomerRead
        + login_customer(credentials: CustomerLogin): Token
        + login_agent(credentials: CustomerLogin): Token
        + login_manager(credentials: CustomerLogin): Token
    }
    
    class TicketEndpoints <<router>> {
        + create_ticket(data: TicketCreate, customer_id: int): TicketRead
        + get_customer_tickets(customer_id: int): List[TicketRead]
        + get_ticket_by_id(ticket_id: int, user: tuple): TicketRead
    }
    
    class AgentEndpoints <<router>> {
        + get_all_tickets(agent_id: int, filters: dict): List[TicketRead]
        + get_my_tickets(agent_id: int): List[TicketRead]
        + assign_ticket(ticket_id: int, agent_id: int): TicketRead
        + resolve_ticket(ticket_id: int, agent_id: int): TicketRead
        + get_all_customers(agent_id: int): List[CustomerRead]
    }
    
    class AIChatEndpoints <<router>> {
        + handle_ai_chat(input: MultimodalInput, customer_id: int): AIOutput
    }
    
    class ManagerEndpoints <<router>> {
        + get_all_agents(manager_id: int): List[AgentRead]
        + get_all_tickets(manager_id: int): List[TicketRead]
    }
}

' ===== CONFIGURATION =====

package "Configuration" {
    
    class Settings {
        + DATABASE_URL: str
        + SECRET_KEY: str
        + ALGORITHM: str
        + ACCESS_TOKEN_EXPIRE_MINUTES: int
        + OPENAI_API_KEY: str
        + LLM_MODEL: str
        + LLM_TEMPERATURE: float
        + LLM_MAX_TOKENS: int
        --
        + __init__()
        + get_settings(): Settings
    }
    
    class DatabaseConfig {
        + engine: Engine
        + SessionLocal: sessionmaker
        + Base: DeclarativeMeta
        --
        + get_db(): Generator[Session]
    }
}

' ===== RELATIONSHIPS =====

' Database Relationships
Customer "1" -- "0..*" SupportTicket : creates >
SupportAgent "1" -- "0..*" SupportTicket : handles >
SupportTicket "1" -- "0..*" AIResponse : has >

' Service uses Database Models
UserService ..> Customer : <<uses>>
UserService ..> SupportAgent : <<uses>>
UserService ..> Manager : <<uses>>
TicketService ..> SupportTicket : <<uses>>
AIService ..> AIResponse : <<uses>>

' Service uses Schemas
UserService ..> CustomerCreate : <<uses>>
UserService ..> CustomerRead : <<uses>>
TicketService ..> TicketCreate : <<uses>>
TicketService ..> TicketRead : <<uses>>
AIService ..> MultimodalInput : <<uses>>
AIService ..> AIOutput : <<uses>>

' API Endpoints use Services
AuthEndpoints ..> UserService : <<depends>>
AuthEndpoints ..> SecurityUtils : <<depends>>
TicketEndpoints ..> TicketService : <<depends>>
AgentEndpoints ..> TicketService : <<depends>>
AIChatEndpoints ..> AIService : <<depends>>
ManagerEndpoints ..> UserService : <<depends>>
ManagerEndpoints ..> TicketService : <<depends>>

' AI Components
AIService ..> LangGraphWorkflow : <<uses>>
LangGraphWorkflow ..> AgentState : <<uses>>
LangGraphWorkflow ..> AITools : <<uses>>
AITools ..> SupportTicket : <<creates>>

' Dependencies
AuthEndpoints ..> Dependencies : <<uses>>
TicketEndpoints ..> Dependencies : <<uses>>
AgentEndpoints ..> Dependencies : <<uses>>
AIChatEndpoints ..> Dependencies : <<uses>>
ManagerEndpoints ..> Dependencies : <<uses>>

' Configuration
Settings <.. DatabaseConfig : <<uses>>
DatabaseConfig <.. UserService : <<uses>>
DatabaseConfig <.. TicketService : <<uses>>
DatabaseConfig <.. AIService : <<uses>>

@enduml
```

---

## 2. Class Descriptions

### 2.1 Database Models (SQLAlchemy ORM)

#### Customer
**Purpose:** Represents a customer user in the system  
**Table:** `customers`

| Attribute | Type | Description |
|-----------|------|-------------|
| `customerid` | int (PK) | Unique customer identifier |
| `name` | str | Customer's full name |
| `email` | str (unique) | Customer's email (login) |
| `password` | str | Bcrypt hashed password |
| `createdat` | datetime | Account creation timestamp |

**Relationships:**
- One-to-Many with `SupportTicket` (creates tickets)

---

#### SupportAgent
**Purpose:** Represents a support agent user  
**Table:** `supportagents`

| Attribute | Type | Description |
|-----------|------|-------------|
| `agentid` | int (PK) | Unique agent identifier |
| `name` | str | Agent's full name |
| `email` | str (unique) | Agent's email (login) |
| `password` | str | Bcrypt hashed password |
| `specialization` | str | Agent's area of expertise |
| `createdat` | datetime | Account creation timestamp |

**Relationships:**
- One-to-Many with `SupportTicket` (handles tickets)

---

#### Manager
**Purpose:** Represents a manager user  
**Table:** `managers`

| Attribute | Type | Description |
|-----------|------|-------------|
| `managerid` | int (PK) | Unique manager identifier |
| `name` | str | Manager's full name |
| `email` | str (unique) | Manager's email (login) |
| `password` | str | Bcrypt hashed password |
| `department` | str | Manager's department |
| `createdat` | datetime | Account creation timestamp |

---

#### SupportTicket
**Purpose:** Represents a customer support ticket  
**Table:** `supporttickets`

| Attribute | Type | Description |
|-----------|------|-------------|
| `ticketid` | int (PK) | Unique ticket identifier |
| `customerid` | int (FK) | Reference to customer |
| `issuedescription` | str | Description of the issue |
| `status` | str | Current status (Open/In Progress/Resolved/Closed) |
| `priority` | str | Priority level (Low/Medium/High/Critical) |
| `createdat` | datetime | Ticket creation timestamp |
| `resolvedat` | datetime | Resolution timestamp (nullable) |
| `supportagentid` | int (FK) | Reference to assigned agent (nullable) |

**Relationships:**
- Many-to-One with `Customer` (belongs to customer)
- Many-to-One with `SupportAgent` (assigned to agent)
- One-to-Many with `AIResponse` (has AI responses)

---

#### AIResponse
**Purpose:** Stores AI-generated responses  
**Table:** `airesponses`

| Attribute | Type | Description |
|-----------|------|-------------|
| `responseid` | int (PK) | Unique response identifier |
| `ticketid` | int (FK) | Reference to ticket (nullable) |
| `generatedtext` | str | AI-generated response text |
| `confidencescore` | float | Confidence score (0.0-1.0) |
| `timestamp` | datetime | Response generation timestamp |

**Relationships:**
- Many-to-One with `SupportTicket` (linked to ticket)

---

### 2.2 Pydantic Schemas (Data Transfer Objects)

#### CustomerCreate
**Purpose:** Request schema for customer registration

| Field | Type | Validation |
|-------|------|------------|
| `name` | str | Required, min 1 char |
| `email` | EmailStr | Valid email format |
| `password` | str | Required, min 8 chars |

**Methods:**
- `validate_password()`: Ensures password meets requirements

---

#### CustomerRead
**Purpose:** Response schema for customer data

| Field | Type | Alias |
|-------|------|-------|
| `customerID` | int | `customerid` |
| `name` | str | - |
| `email` | str | - |

**Config:**
- `from_attributes = True` (ORM mode)
- `populate_by_name = True` (field aliases)

---

#### Token
**Purpose:** Authentication response schema

| Field | Type | Description |
|-------|------|-------------|
| `access_token` | str | JWT token |
| `token_type` | str | "bearer" |
| `user` | Union | CustomerRead \| AgentRead \| ManagerRead |

---

#### TicketCreate
**Purpose:** Request schema for ticket creation

| Field | Type | Default | Validation |
|-------|------|---------|------------|
| `issueDescription` | str | - | Required, max 500 chars |
| `priority` | str | "Medium" | Low/Medium/High/Critical |

**Methods:**
- `validate_priority()`: Ensures valid priority value

---

#### TicketRead
**Purpose:** Response schema for ticket data

| Field | Type | Alias |
|-------|------|-------|
| `ticketID` | int | `ticketid` |
| `customerID` | int | `customerid` |
| `issueDescription` | str | `issuedescription` |
| `status` | str | - |
| `priority` | str | - |
| `createdAt` | datetime | `createdat` |
| `resolvedAt` | datetime \| None | `resolvedat` |
| `supportAgentID` | int \| None | `supportagentid` |

---

#### MultimodalInput
**Purpose:** Request schema for AI chat

| Field | Type | Required |
|-------|------|----------|
| `message_text` | str | Yes |
| `conversation_id` | int \| None | No |
| `attachment_id` | int \| None | No |

---

#### AIOutput
**Purpose:** Response schema for AI chat

| Field | Type | Description |
|-------|------|-------------|
| `response_text` | str | AI-generated message |
| `action_taken` | str | RESPOND/TICKET_CREATED/REFERRAL_SUCCESS/ERROR |
| `is_complete` | bool | Conversation completion flag |

---

### 2.3 Service Layer Classes

#### UserService
**Purpose:** Business logic for user management

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `__init__` | `db: Session` | - | Initialize with DB session |
| `create_customer` | `customer: CustomerCreate` | `Customer` | Register new customer |
| `get_customer_by_email` | `email: str` | `Customer \| None` | Find customer by email |
| `authenticate_customer` | `email: str, password: str` | `Customer \| None` | Verify credentials |
| `get_agent_by_email` | `email: str` | `SupportAgent \| None` | Find agent by email |
| `authenticate_agent` | `email: str, password: str` | `SupportAgent \| None` | Verify agent credentials |
| `get_manager_by_email` | `email: str` | `Manager \| None` | Find manager by email |
| `authenticate_manager` | `email: str, password: str` | `Manager \| None` | Verify manager credentials |

---

#### TicketService
**Purpose:** Business logic for ticket management

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `__init__` | `db: Session` | - | Initialize with DB session |
| `create_ticket` | `customer_id: int, details: TicketCreate` | `SupportTicket` | Create new ticket |
| `get_tickets_by_customer` | `customer_id: int` | `List[SupportTicket]` | Get customer's tickets |
| `get_ticket_by_id` | `ticket_id: int` | `SupportTicket \| None` | Get single ticket |
| `get_all_tickets` | `filters: dict` | `List[SupportTicket]` | Get all tickets with filters |
| `assign_agent_to_ticket` | `ticket_id: int, agent_id: int` | `SupportTicket` | Assign ticket to agent |
| `update_ticket` | `ticket_id: int, updates: TicketUpdate` | `SupportTicket` | Update ticket fields |
| `resolve_ticket` | `ticket_id: int` | `SupportTicket` | Mark ticket as resolved |

---

#### AIService
**Purpose:** Business logic for AI chat

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `__init__` | `db: Session` | - | Initialize with DB session |
| `run_ai_conversation` | `customer_id: int, input: MultimodalInput` | `AIOutput` | Process AI conversation |
| `log_ai_response` | `ticket_id: int, text: str, score: float` | `AIResponse` | Log AI response to DB |

---

### 2.4 Security & Utilities

#### SecurityUtils
**Purpose:** Security and cryptography utilities

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `verify_password` | `plain: str, hashed: str` | `bool` | Verify password against hash |
| `get_password_hash` | `password: str` | `str` | Generate bcrypt hash |
| `create_access_token` | `data: dict, expires: timedelta` | `str` | Create JWT token |
| `decode_access_token` | `token: str` | `dict` | Decode and validate JWT |

---

#### Dependencies
**Purpose:** FastAPI dependency injection

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `get_db_session` | - | `Session` | Get database session |
| `get_current_customer_id` | `token: str` | `int` | Extract customer ID from token |
| `get_current_agent_id` | `token: str` | `int` | Extract agent ID from token |
| `get_current_manager_id` | `token: str` | `int` | Extract manager ID from token |
| `get_current_user` | `token: str` | `tuple[str, int]` | Extract role and user ID |

---

### 2.5 AI Components

#### AgentState
**Purpose:** State container for LangGraph workflow

| Field | Type | Description |
|-------|------|-------------|
| `messages` | `List[BaseMessage]` | Conversation messages |
| `customer_id` | `int` | Customer identifier |
| `intent` | `str` | Classified intent |
| `ticket_details` | `dict` | Extracted ticket information |
| `action_taken` | `str` | Action performed |

---

#### LangGraphWorkflow
**Purpose:** AI conversation workflow orchestration

| Attribute | Type | Description |
|-----------|------|-------------|
| `llm` | `ChatOpenAI` | OpenAI LLM instance |
| `workflow` | `StateGraph` | LangGraph state machine |

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `__init__` | - | - | Initialize LLM and workflow |
| `pre_process_input` | `state: AgentState` | `dict` | Classify user intent |
| `goal_classifier` | `state: AgentState` | `dict` | Alternative intent classifier |
| `ticket_creation_agent` | `state: AgentState` | `dict` | Extract and create ticket |
| `general_chat_node` | `state: AgentState` | `dict` | Handle general conversation |
| `refer_to_human_node` | `state: AgentState` | `dict` | Escalate to human agent |
| `route_intent` | `state: AgentState` | `str` | Route based on intent |
| `compile` | - | `CompiledGraph` | Compile workflow graph |

---

#### AITools
**Purpose:** LangChain tools for AI agents

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `set_db_session` | `db: Session` | `void` | Inject database session |
| `create_support_ticket_tool` | `customer_id: int, description: str, priority: str` | `str` | Create ticket (LangChain tool) |

---

### 2.6 API Endpoint Routers

#### AuthEndpoints
**Purpose:** Authentication endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/customer/register` | POST | Register customer |
| `/api/v1/auth/customer/login` | POST | Customer login |
| `/api/v1/auth/agent/login` | POST | Agent login |
| `/api/v1/auth/manager/login` | POST | Manager login |

---

#### TicketEndpoints
**Purpose:** Customer ticket endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/tickets` | POST | Create ticket |
| `/api/v1/tickets` | GET | Get customer's tickets |
| `/api/v1/tickets/{id}` | GET | Get single ticket |

---

#### AgentEndpoints
**Purpose:** Agent operation endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/agent/tickets` | GET | Get all tickets |
| `/api/v1/agent/tickets/my-tickets` | GET | Get assigned tickets |
| `/api/v1/agent/tickets/{id}/assign` | POST | Assign ticket |
| `/api/v1/agent/tickets/{id}/resolve` | POST | Resolve ticket |
| `/api/v1/agent/customers` | GET | Get all customers |

---

#### AIChatEndpoints
**Purpose:** AI chat endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/ai/chat` | POST | Send chat message |

---

#### ManagerEndpoints
**Purpose:** Manager operation endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/manager/agents` | GET | Get all agents |
| `/api/v1/manager/tickets` | GET | Get all tickets |

---

### 2.7 Configuration Classes

#### Settings
**Purpose:** Application configuration

| Attribute | Type | Description |
|-----------|------|-------------|
| `DATABASE_URL` | str | PostgreSQL connection string |
| `SECRET_KEY` | str | JWT secret key |
| `ALGORITHM` | str | JWT algorithm (HS256) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | int | Token expiration (1440) |
| `OPENAI_API_KEY` | str | OpenAI API key |
| `LLM_MODEL` | str | LLM model name |
| `LLM_TEMPERATURE` | float | LLM temperature setting |
| `LLM_MAX_TOKENS` | int | Max tokens per request |

---

#### DatabaseConfig
**Purpose:** Database connection configuration

| Attribute | Type | Description |
|-----------|------|-------------|
| `engine` | `Engine` | SQLAlchemy engine |
| `SessionLocal` | `sessionmaker` | Session factory |
| `Base` | `DeclarativeMeta` | Declarative base |

| Method | Returns | Description |
|--------|---------|-------------|
| `get_db` | `Generator[Session]` | Dependency for DB sessions |

---

## 3. Relationships

### 3.1 Database Relationships (Entity Relationships)

```
Customer (1) ───creates──> (0..*) SupportTicket
                                        │
                                        │ handled by
                                        ▼
SupportAgent (1) ───handles──> (0..*) SupportTicket
                                        │
                                        │ has
                                        ▼
                             (0..*) AIResponse
```

**Cardinality:**
- One Customer can create many SupportTickets
- One SupportAgent can handle many SupportTickets
- One SupportTicket can have many AIResponses

**Foreign Keys:**
- `SupportTicket.customerid` → `Customer.customerid`
- `SupportTicket.supportagentid` → `SupportAgent.agentid`
- `AIResponse.ticketid` → `SupportTicket.ticketid`

---

### 3.2 Layer Dependencies

```
┌─────────────────────────────────────────┐
│         API Endpoints (Routes)          │
│  AuthEndpoints, TicketEndpoints, etc.   │
└─────────────────┬───────────────────────┘
                  │ depends on
                  ▼
┌─────────────────────────────────────────┐
│         Service Layer                    │
│  UserService, TicketService, AIService  │
└─────────────────┬───────────────────────┘
                  │ uses
                  ▼
┌─────────────────────────────────────────┐
│         Database Models (ORM)            │
│  Customer, SupportTicket, AIResponse    │
└──────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│         Pydantic Schemas                 │
│  CustomerCreate, TicketRead, etc.       │
└─────────────────────────────────────────┘
        ▲               ▲
        │               │
        │               │
   API Layer      Service Layer
```

---

### 3.3 AI Workflow Relationships

```
AIService
    │
    │ invokes
    ▼
LangGraphWorkflow
    │
    │ uses
    ├──> AgentState (state container)
    │
    │ uses
    └──> AITools (database operations)
            │
            │ creates
            ▼
        SupportTicket
```

---

## 4. Database Models (SQLAlchemy) - Detailed

### Complete Code Structure

```python
# File: app/models/sql_models.py

from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.sql import func
from app.db.base import Base

class Customer(Base):
    __tablename__ = "customers"
    
    customerid = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    createdat = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship (implicit, via foreign key)
    # tickets = relationship("SupportTicket", back_populates="customer")


class SupportAgent(Base):
    __tablename__ = "supportagents"
    
    agentid = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    specialization = Column(String(100))
    createdat = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship (implicit, via foreign key)
    # tickets = relationship("SupportTicket", back_populates="agent")


class Manager(Base):
    __tablename__ = "managers"
    
    managerid = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    department = Column(String(100))
    createdat = Column(DateTime(timezone=True), server_default=func.now())


class SupportTicket(Base):
    __tablename__ = "supporttickets"
    
    ticketid = Column(Integer, primary_key=True, index=True)
    customerid = Column(Integer, ForeignKey("customers.customerid"), nullable=False, index=True)
    issuedescription = Column(Text, nullable=False)
    status = Column(String(50), default="Open", index=True)
    priority = Column(String(20), default="Medium")
    createdat = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    resolvedat = Column(DateTime(timezone=True), nullable=True)
    supportagentid = Column(Integer, ForeignKey("supportagents.agentid"), nullable=True, index=True)
    
    # Relationships (can be added)
    # customer = relationship("Customer", back_populates="tickets")
    # agent = relationship("SupportAgent", back_populates="tickets")
    # ai_responses = relationship("AIResponse", back_populates="ticket")


class AIResponse(Base):
    __tablename__ = "airesponses"
    
    responseid = Column(Integer, primary_key=True, index=True)
    ticketid = Column(Integer, ForeignKey("supporttickets.ticketid"), nullable=True, index=True)
    generatedtext = Column(Text, nullable=False)
    confidencescore = Column(Float, default=0.0)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    # Relationship
    # ticket = relationship("SupportTicket", back_populates="ai_responses")
```

---

## 5. Pydantic Schemas - Detailed

### Complete Schema Structure

```python
# File: app/schemas/pydantic_models.py

from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import datetime
from typing import Optional, Union

# ===== Customer Schemas =====

class CustomerCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)
    
    @field_validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        return v


class CustomerRead(BaseModel):
    customerID: int = Field(..., alias='customerid')
    name: str
    email: str
    
    model_config = {
        "from_attributes": True,
        "populate_by_name": True
    }


class CustomerLogin(BaseModel):
    email: EmailStr
    password: str


# ===== Agent Schemas =====

class AgentRead(BaseModel):
    agentID: int = Field(..., alias='agentid')
    name: str
    email: str
    specialization: Optional[str] = None
    
    model_config = {
        "from_attributes": True,
        "populate_by_name": True
    }


# ===== Manager Schemas =====

class ManagerRead(BaseModel):
    managerID: int = Field(..., alias='managerid')
    name: str
    email: str
    department: Optional[str] = None
    
    model_config = {
        "from_attributes": True,
        "populate_by_name": True
    }


# ===== Ticket Schemas =====

class TicketCreate(BaseModel):
    issueDescription: str = Field(..., min_length=1, max_length=500)
    priority: str = Field(default="Medium")
    
    @field_validator('priority')
    def validate_priority(cls, v):
        valid = ['Low', 'Medium', 'High', 'Critical']
        if v not in valid:
            raise ValueError(f'Priority must be one of {valid}')
        return v


class TicketRead(BaseModel):
    ticketID: int = Field(..., alias='ticketid')
    customerID: int = Field(..., alias='customerid')
    issueDescription: str = Field(..., alias='issuedescription')
    status: str
    priority: str
    createdAt: datetime = Field(..., alias='createdat')
    resolvedAt: Optional[datetime] = Field(None, alias='resolvedat')
    supportAgentID: Optional[int] = Field(None, alias='supportagentid')
    
    model_config = {
        "from_attributes": True,
        "populate_by_name": True
    }


class TicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    supportAgentID: Optional[int] = None


# ===== Auth Schemas =====

class Token(BaseModel):
    access_token: str
    token_type: str
    user: Union[CustomerRead, AgentRead, ManagerRead]


# ===== AI Schemas =====

class MultimodalInput(BaseModel):
    message_text: str = Field(..., description="The user's text input.")
    conversation_id: Optional[int] = Field(None, description="The ticketID/session ID for context.")
    attachment_id: Optional[int] = Field(None, description="ID of the uploaded file/attachment.")


class AIOutput(BaseModel):
    response_text: str
    action_taken: str = Field(..., description="e.g., 'RESPOND', 'TICKET_CREATED', 'REFERRAL_SUCCESS'")
    is_complete: bool = False
```

---

## 6. Service Classes - Detailed

### UserService Implementation

```python
# File: app/services/user_service.py

from sqlalchemy.orm import Session
from app.models.sql_models import Customer, SupportAgent, Manager
from app.schemas.pydantic_models import CustomerCreate
from app.core.security import get_password_hash, verify_password
from typing import Optional

class UserService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_customer(self, customer: CustomerCreate) -> Customer:
        """Create a new customer"""
        hashed_password = get_password_hash(customer.password)
        db_customer = Customer(
            name=customer.name,
            email=customer.email,
            password=hashed_password
        )
        self.db.add(db_customer)
        self.db.commit()
        self.db.refresh(db_customer)
        return db_customer
    
    def get_customer_by_email(self, email: str) -> Optional[Customer]:
        """Find customer by email"""
        return self.db.query(Customer).filter(Customer.email == email).first()
    
    def authenticate_customer(self, email: str, password: str) -> Optional[Customer]:
        """Verify customer credentials"""
        customer = self.get_customer_by_email(email)
        if not customer:
            return None
        if not verify_password(password, customer.password):
            return None
        return customer
    
    # Similar methods for Agent and Manager...
```

---

### TicketService Implementation

```python
# File: app/services/ticket_service.py

from sqlalchemy.orm import Session
from app.models.sql_models import SupportTicket
from app.schemas.pydantic_models import TicketCreate, TicketUpdate
from datetime import datetime
from typing import List, Optional

class TicketService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_ticket(self, customer_id: int, details: TicketCreate) -> SupportTicket:
        """Create a new support ticket"""
        ticket = SupportTicket(
            customerid=customer_id,
            issuedescription=details.issueDescription,
            priority=details.priority,
            status="Open"
        )
        self.db.add(ticket)
        self.db.commit()
        self.db.refresh(ticket)
        return ticket
    
    def get_tickets_by_customer(self, customer_id: int) -> List[SupportTicket]:
        """Get all tickets for a customer"""
        return self.db.query(SupportTicket)\
            .filter(SupportTicket.customerid == customer_id)\
            .order_by(SupportTicket.createdat.desc())\
            .all()
    
    def assign_agent_to_ticket(self, ticket_id: int, agent_id: int) -> SupportTicket:
        """Assign ticket to an agent"""
        ticket = self.get_ticket_by_id(ticket_id)
        ticket.supportagentid = agent_id
        ticket.status = "In Progress"
        self.db.commit()
        self.db.refresh(ticket)
        return ticket
    
    def resolve_ticket(self, ticket_id: int) -> SupportTicket:
        """Mark ticket as resolved"""
        ticket = self.get_ticket_by_id(ticket_id)
        ticket.status = "Resolved"
        ticket.resolvedat = datetime.utcnow()
        self.db.commit()
        self.db.refresh(ticket)
        return ticket
```

---

## 7. AI/LangGraph Classes - Detailed

### LangGraph Workflow Structure

```python
# File: app/ai/langgraph_flow.py

from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated, Dict, List
from operator import add
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_openai import ChatOpenAI
from app.core.config import settings

# State Definition
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], add]
    customer_id: int
    intent: str
    ticket_details: Dict
    action_taken: str

# LLM Initialization
llm = ChatOpenAI(
    model=settings.LLM_MODEL,
    temperature=settings.LLM_TEMPERATURE,
    max_tokens=settings.LLM_MAX_TOKENS,
    openai_api_key=settings.OPENAI_API_KEY
)

# Workflow Functions
def pre_process_input(state: AgentState) -> Dict:
    """Classify user intent using LLM"""
    # Implementation...
    return {"intent": intent}

def ticket_creation_agent(state: AgentState) -> Dict:
    """Extract ticket details and create ticket"""
    # Implementation...
    return {
        "messages": [AIMessage(content=response_text)],
        "ticket_details": ticket_details,
        "action_taken": "TICKET_CREATED"
    }

def general_chat_node(state: AgentState) -> Dict:
    """Handle general conversation"""
    # Implementation...
    return {
        "messages": [AIMessage(content=response_text)],
        "action_taken": "RESPOND"
    }

def refer_to_human_node(state: AgentState) -> Dict:
    """Escalate to human agent"""
    # Implementation...
    return {
        "messages": [AIMessage(content=response)],
        "action_taken": "REFERRAL_SUCCESS"
    }

def route_intent(state: AgentState) -> str:
    """Route based on classified intent"""
    intent = state.get("intent", "CHAT")
    if intent == "TICKET":
        return "ticket_creator"
    elif intent == "HUMAN":
        return "refer_to_human"
    else:
        return "general_chat"

# Build Workflow
workflow = StateGraph(AgentState)
workflow.add_node("pre_process", pre_process_input)
workflow.add_node("ticket_creator", ticket_creation_agent)
workflow.add_node("general_chat", general_chat_node)
workflow.add_node("refer_to_human", refer_to_human_node)

workflow.set_entry_point("pre_process")
workflow.add_conditional_edges("pre_process", route_intent, {
    "ticket_creator": "ticket_creator",
    "refer_to_human": "refer_to_human",
    "general_chat": "general_chat",
})

workflow.add_edge("ticket_creator", END)
workflow.add_edge("general_chat", END)
workflow.add_edge("refer_to_human", END)

app_graph = workflow.compile()
```

---

## Summary

### Total Classes: **30+**

| Category | Count | Classes |
|----------|-------|---------|
| **Database Models** | 5 | Customer, SupportAgent, Manager, SupportTicket, AIResponse |
| **Pydantic Schemas** | 11 | CustomerCreate/Read/Login, AgentRead, ManagerRead, TicketCreate/Read/Update, Token, MultimodalInput, AIOutput |
| **Services** | 3 | UserService, TicketService, AIService |
| **Security/Utils** | 2 | SecurityUtils, Dependencies |
| **AI Components** | 3 | AgentState, LangGraphWorkflow, AITools |
| **API Routers** | 5 | AuthEndpoints, TicketEndpoints, AgentEndpoints, AIChatEndpoints, ManagerEndpoints |
| **Configuration** | 2 | Settings, DatabaseConfig |

---

**Document Version:** 1.0.0  
**Last Updated:** October 20, 2025  
**Status:** ✅ Complete
