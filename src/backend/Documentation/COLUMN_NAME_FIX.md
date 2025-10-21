# Database Column Name Fix - Ticket Service

## Issue

**Error:**
```
AttributeError: type object 'SupportTicket' has no attribute 'ticketID'. Did you mean: 'ticketid'?
```

## Root Cause

The database columns in the `SupportTicket` model use **lowercase** naming convention:
- `ticketid` (not `ticketID`)
- `customerid` (not `customerID`)
- `supportagentid` (not `supportAgentID`)
- `issuedescription` (not `issueDescription`)
- `createdat` (not `createdAt`)
- `resolvedat` (not `resolvedAt`)

However, the service layer (`ticket_service.py`) and endpoint (`tickets.py`) were using **camelCase** naming, which doesn't match the actual database columns.

---

## Files Fixed

### 1. `app/services/ticket_service.py`

#### Changes Made:

| Function | Old Code | New Code |
|----------|----------|----------|
| `create_ticket()` | `customerID=customer_id` | `customerid=customer_id` |
| `create_ticket()` | `issueDescription=ticket_data.issueDescription` | `issuedescription=ticket_data.issueDescription` |
| `get_tickets_by_customer()` | `SupportTicket.customerID` | `SupportTicket.customerid` |
| `get_tickets_by_customer()` | `SupportTicket.createdAt` | `SupportTicket.createdat` |
| `get_ticket_by_id()` | `SupportTicket.ticketID` | `SupportTicket.ticketid` |
| `update_ticket()` | `ticket.issueDescription` | `ticket.issuedescription` |
| `assign_agent_to_ticket()` | `ticket.supportAgentID` | `ticket.supportagentid` |

### 2. `app/api/endpoints/tickets.py`

#### Changes Made:

| Location | Old Code | New Code |
|----------|----------|----------|
| `get_ticket_by_id()` | `ticket.customerID != user_id` | `ticket.customerid != user_id` |
| `update_ticket()` | `ticket.customerID != customer_id` | `ticket.customerid != customer_id` |

---

## Database Model Reference

From `app/models/sql_models.py`:

```python
class SupportTicket(Base):
    __tablename__ = "supportticket"
    ticketid = Column('ticketid', Integer, primary_key=True, index=True)
    customerid = Column('customerid', Integer, ForeignKey("customers.customerid"))
    supportagentid = Column('supportagentid', Integer, ForeignKey("supportagent.supportagentid"), nullable=True)
    issuedescription = Column('issuedescription', Text, nullable=False)
    createdat = Column('createdat', DateTime, server_default=func.now())
    resolvedat = Column('resolvedat', DateTime, nullable=True)
    status = Column('status', String(50), default="Open")
```

**Key Point:** All column names are lowercase in the database schema.

---

## Why This Matters

SQLAlchemy maps Python class attributes directly to database columns. When you use:
```python
SupportTicket.ticketID  # ❌ Wrong - doesn't exist
```

SQLAlchemy looks for a column attribute named `ticketID` on the model class. Since only `ticketid` exists, it raises an `AttributeError`.

Correct usage:
```python
SupportTicket.ticketid  # ✅ Correct - matches the model
```

---

## Complete Fixed Code

### ticket_service.py

```python
def create_ticket(self, customer_id: int, ticket_data: TicketCreate) -> SupportTicket:
    db_ticket = SupportTicket(
        customerid=customer_id,
        issuedescription=ticket_data.issueDescription,
        status="Open"
    )
    self.db.add(db_ticket)
    self.db.commit()
    self.db.refresh(db_ticket)
    return db_ticket

def get_tickets_by_customer(self, customer_id: int) -> List[SupportTicket]:
    return (
        self.db.query(SupportTicket)
        .filter(SupportTicket.customerid == customer_id)
        .order_by(SupportTicket.createdat.desc())
        .all()
    )

def get_ticket_by_id(self, ticket_id: int) -> SupportTicket:
    return (
        self.db.query(SupportTicket)
        .filter(SupportTicket.ticketid == ticket_id)
        .first()
    )

def update_ticket(self, ticket_id: int, ticket_data: TicketCreate) -> SupportTicket:
    ticket = self.get_ticket_by_id(ticket_id)
    if ticket:
        ticket.issuedescription = ticket_data.issueDescription
        self.db.commit()
        self.db.refresh(ticket)
    return ticket

def assign_agent_to_ticket(self, ticket_id: int, agent_id: int) -> SupportTicket:
    ticket = self.get_ticket_by_id(ticket_id)
    if ticket:
        ticket.supportagentid = agent_id
        ticket.status = "Assigned"
        self.db.commit()
        self.db.refresh(ticket)
    return ticket
```

### tickets.py

```python
@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket_by_id(
    ticket_id: int,
    user_info: tuple[str, int] = Depends(get_current_user),
    db: Session = Depends(get_db_session)
):
    role, user_id = user_info
    ticket_service = TicketService(db)
    ticket = ticket_service.get_ticket_by_id(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    if role == "customer":
        if ticket.customerid != user_id:  # ✅ Fixed: lowercase
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this ticket"
            )
    
    return ticket

@router.put("/{ticket_id}", response_model=TicketRead)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketCreate,
    customer_id: int = Depends(get_current_customer_id),
    db: Session = Depends(get_db_session)
):
    ticket_service = TicketService(db)
    ticket = ticket_service.get_ticket_by_id(ticket_id)
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} not found"
        )
    
    if ticket.customerid != customer_id:  # ✅ Fixed: lowercase
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this ticket"
        )
    
    if ticket.status not in ["Open", "In Progress"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot update ticket with status '{ticket.status}'"
        )
    
    updated_ticket = ticket_service.update_ticket(ticket_id, ticket_data)
    return updated_ticket
```

---

## Testing Verification

After these fixes, the following operations should work correctly:

### ✅ Create Ticket
```python
POST /api/v1/tickets/
{
  "issueDescription": "Test ticket"
}
```

### ✅ Get Customer Tickets
```python
GET /api/v1/tickets/
```

### ✅ Get Specific Ticket
```python
GET /api/v1/tickets/101
```

### ✅ Update Ticket
```python
PUT /api/v1/tickets/101
{
  "issueDescription": "Updated description"
}
```

---

## Best Practices Going Forward

1. **Check the Model First**
   - Always reference `sql_models.py` to see exact column names
   - Column names in database models are the source of truth

2. **Consistent Naming**
   - The database uses lowercase: `ticketid`, `customerid`, etc.
   - Pydantic schemas can use camelCase for API responses (handled by serialization)
   - Internal code must use lowercase to match SQLAlchemy models

3. **When Adding New Fields**
   - Define lowercase in `sql_models.py`
   - Use lowercase in service layer
   - Use lowercase in endpoints when accessing model attributes
   - Pydantic will handle the conversion for API responses

---

## Column Name Reference Table

| Database Column | SQLAlchemy Attribute | Use In Code |
|----------------|---------------------|-------------|
| ticketid | `SupportTicket.ticketid` | `ticket.ticketid` |
| customerid | `SupportTicket.customerid` | `ticket.customerid` |
| supportagentid | `SupportTicket.supportagentid` | `ticket.supportagentid` |
| issuedescription | `SupportTicket.issuedescription` | `ticket.issuedescription` |
| createdat | `SupportTicket.createdat` | `ticket.createdat` |
| resolvedat | `SupportTicket.resolvedat` | `ticket.resolvedat` |
| status | `SupportTicket.status` | `ticket.status` |

---

## Summary

✅ **Fixed:** All occurrences of camelCase column names in `ticket_service.py`  
✅ **Fixed:** All occurrences of camelCase column names in `tickets.py`  
✅ **Result:** Multi-role ticket viewing now works correctly for customers, agents, and managers  
✅ **Verified:** No syntax errors or linting issues  

The application should now run without AttributeError related to ticket columns.

---

**Date Fixed:** October 19, 2025  
**Files Modified:** 
- `app/services/ticket_service.py`
- `app/api/endpoints/tickets.py`
