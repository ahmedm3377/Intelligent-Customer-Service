# Ticket View Permissions - Multi-Role Access

## Overview

The `GET /tickets/{ticket_id}` endpoint has been updated to support **multi-role authentication**, allowing customers, agents, and managers to view tickets with appropriate permission checks.

---

## Endpoint

**GET /api/v1/tickets/{ticket_id}**

---

## Authentication & Authorization

### Supported Roles

| Role | Access Level | Description |
|------|-------------|-------------|
| **Customer** | Own tickets only | Can only view tickets they created |
| **Agent** | All tickets | Can view any ticket in the system |
| **Manager** | All tickets | Can view any ticket in the system |

### Token Types

The endpoint accepts JWT tokens from any of these login endpoints:
- `POST /api/v1/auth/login` (Customer login)
- `POST /api/v1/auth/agent-login` (Agent login)
- `POST /api/v1/auth/manager-login` (Manager login)

---

## Request

### Headers

```http
Authorization: Bearer {jwt_token}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ticket_id` | integer | Yes | The unique identifier of the ticket |

---

## Response Examples

### Success (200 OK)

Same response for all roles:

```json
{
  "ticketID": 101,
  "customerID": 5,
  "supportAgentID": 2,
  "issueDescription": "Unable to login to my account",
  "status": "In Progress",
  "createdAt": "2025-10-19T10:30:00Z",
  "resolvedAt": null
}
```

### Error Responses

#### 401 Unauthorized - Invalid Token

```json
{
  "detail": "Could not validate credentials"
}
```

#### 403 Forbidden - Customer Accessing Another's Ticket

```json
{
  "detail": "You don't have permission to access this ticket"
}
```

#### 404 Not Found - Ticket Doesn't Exist

```json
{
  "detail": "Ticket with ID 999 not found"
}
```

---

## Access Control Logic

```
┌─────────────────────────────────────────────────┐
│          GET /tickets/{ticket_id}               │
└─────────────────────────────────────────────────┘
                       ↓
        ┌──────────────────────────┐
        │   Decode JWT Token       │
        │   Extract: role, user_id │
        └──────────────────────────┘
                       ↓
        ┌──────────────────────────┐
        │   Fetch ticket from DB   │
        └──────────────────────────┘
                       ↓
                ┌─────┴─────┐
                │  Exists?  │
                └─────┬─────┘
                      │
           ┌──────────┴──────────┐
           │ No                  │ Yes
           ↓                     ↓
    ┌──────────┐      ┌─────────────────┐
    │ 404 Error│      │ Check Role      │
    └──────────┘      └─────────────────┘
                               ↓
                    ┌──────────┴───────────┐
                    │                      │
              ┌─────┴──────┐        ┌──────┴────────┐
              │  Customer? │        │ Agent/Manager?│
              └─────┬──────┘        └──────┬────────┘
                    │                      │
          ┌─────────┴────────┐             ↓
          │                  │      ┌─────────────┐
    ┌─────┴─────┐      ┌────┴────┐ │ Return 200  │
    │Own ticket?│      │Not own? │ │ with ticket │
    └─────┬─────┘      └────┬────┘ └─────────────┘
          │                 │
    ┌─────┴──────┐    ┌────┴─────┐
    │ Return 200 │    │ 403 Error│
    │with ticket │    └──────────┘
    └────────────┘
```

---

## TypeScript Implementation

### API Service

```typescript
// services/ticketApi.ts
interface TicketDetails {
  ticketID: number;
  customerID: number;
  supportAgentID: number | null;
  issueDescription: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

class TicketAPI {
  private baseUrl = 'http://localhost:8000/api/v1';

  private getHeaders(token: string) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  async getTicketById(ticketId: number, token: string): Promise<TicketDetails> {
    const response = await fetch(
      `${this.baseUrl}/tickets/${ticketId}`,
      { headers: this.getHeaders(token) }
    );

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('You do not have permission to view this ticket');
      }
      if (response.status === 404) {
        throw new Error('Ticket not found');
      }
      throw new Error('Failed to fetch ticket');
    }

    return response.json();
  }
}

export const ticketApi = new TicketAPI();
```

### React Component - Customer View

```typescript
// components/CustomerTicketView.tsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ticketApi } from '../services/ticketApi';
import { useAuth } from '../hooks/useAuth';

export const CustomerTicketView: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { token } = useAuth();
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTicket();
  }, [ticketId]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ticketApi.getTicketById(parseInt(ticketId!), token);
      setTicket(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading ticket...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!ticket) return <div>No ticket found</div>;

  return (
    <div className="customer-ticket-view">
      <h2>Ticket #{ticket.ticketID}</h2>
      <div className="status-badge">{ticket.status}</div>
      <div className="ticket-details">
        <p><strong>Issue:</strong> {ticket.issueDescription}</p>
        <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleString()}</p>
        {ticket.resolvedAt && (
          <p><strong>Resolved:</strong> {new Date(ticket.resolvedAt).toLocaleString()}</p>
        )}
        {ticket.supportAgentID ? (
          <p><strong>Assigned to Agent:</strong> #{ticket.supportAgentID}</p>
        ) : (
          <p><strong>Status:</strong> Waiting for assignment</p>
        )}
      </div>
    </div>
  );
};
```

### React Component - Agent/Manager View

```typescript
// components/AgentTicketView.tsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ticketApi } from '../services/ticketApi';
import { useAuth } from '../hooks/useAuth';

export const AgentTicketView: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { token, role } = useAuth(); // role = 'agent' or 'manager'
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTicket();
  }, [ticketId]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ticketApi.getTicketById(parseInt(ticketId!), token);
      setTicket(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading ticket...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!ticket) return <div>No ticket found</div>;

  return (
    <div className="agent-ticket-view">
      <div className="header">
        <h2>Ticket #{ticket.ticketID}</h2>
        <div className="status-badge">{ticket.status}</div>
      </div>

      <div className="ticket-info">
        <section className="issue-section">
          <h3>Issue Description</h3>
          <p>{ticket.issueDescription}</p>
        </section>

        <section className="customer-section">
          <h3>Customer Information</h3>
          <p><strong>Customer ID:</strong> {ticket.customerID}</p>
          <Link to={`/customers/${ticket.customerID}`}>View Customer Profile</Link>
        </section>

        <section className="assignment-section">
          <h3>Assignment</h3>
          {ticket.supportAgentID ? (
            <p>Assigned to Agent #{ticket.supportAgentID}</p>
          ) : (
            <button onClick={() => handleAssign()}>Assign to Me</button>
          )}
        </section>

        <section className="timeline-section">
          <h3>Timeline</h3>
          <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleString()}</p>
          {ticket.resolvedAt && (
            <p><strong>Resolved:</strong> {new Date(ticket.resolvedAt).toLocaleString()}</p>
          )}
        </section>
      </div>
    </div>
  );
};
```

---

## PowerShell Examples

### Customer Viewing Own Ticket

```powershell
# Login as customer
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$customerToken = $loginResponse.access_token

# View ticket
$headers = @{
    Authorization = "Bearer $customerToken"
}

$ticket = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/tickets/101" -Headers $headers
Write-Host "Ticket #$($ticket.ticketID): $($ticket.issueDescription)"
```

### Agent Viewing Any Ticket

```powershell
# Login as agent
$agentLoginBody = @{
    email = "agent@company.com"
    password = "agentpass123"
} | ConvertTo-Json

$agentLoginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/agent-login" -Method Post -Body $agentLoginBody -ContentType "application/json"
$agentToken = $agentLoginResponse.access_token

# View any ticket (no restriction)
$headers = @{
    Authorization = "Bearer $agentToken"
}

$ticket = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/tickets/101" -Headers $headers
Write-Host "Viewing ticket for Customer ID: $($ticket.customerID)"
```

### Manager Viewing Any Ticket

```powershell
# Login as manager
$managerLoginBody = @{
    email = "manager@company.com"
    password = "managerpass123"
} | ConvertTo-Json

$managerLoginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/manager-login" -Method Post -Body $managerLoginBody -ContentType "application/json"
$managerToken = $managerLoginResponse.access_token

# View any ticket
$headers = @{
    Authorization = "Bearer $managerToken"
}

$ticket = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/tickets/101" -Headers $headers
Write-Host "Ticket Status: $($ticket.status)"
Write-Host "Assigned to Agent: $($ticket.supportAgentID)"
```

---

## Testing Scenarios

### Test Case 1: Customer Viewing Own Ticket
**Expected:** ✅ Success (200)

```bash
# Customer ID 5 viewing ticket created by Customer ID 5
GET /api/v1/tickets/101
Authorization: Bearer {customer_token}
```

### Test Case 2: Customer Viewing Another's Ticket
**Expected:** ❌ Forbidden (403)

```bash
# Customer ID 5 trying to view ticket created by Customer ID 7
GET /api/v1/tickets/102
Authorization: Bearer {customer_token}
```

### Test Case 3: Agent Viewing Any Ticket
**Expected:** ✅ Success (200)

```bash
# Agent viewing any ticket regardless of customer
GET /api/v1/tickets/101
Authorization: Bearer {agent_token}
```

### Test Case 4: Manager Viewing Any Ticket
**Expected:** ✅ Success (200)

```bash
# Manager viewing any ticket
GET /api/v1/tickets/101
Authorization: Bearer {manager_token}
```

### Test Case 5: Invalid Token
**Expected:** ❌ Unauthorized (401)

```bash
GET /api/v1/tickets/101
Authorization: Bearer invalid_token_here
```

### Test Case 6: Non-existent Ticket
**Expected:** ❌ Not Found (404)

```bash
GET /api/v1/tickets/99999
Authorization: Bearer {valid_token}
```

---

## Postman Collection Update

Add these test cases to your Postman collection:

```json
{
  "name": "Get Ticket - Customer (Own)",
  "request": {
    "method": "GET",
    "header": [
      {
        "key": "Authorization",
        "value": "Bearer {{customer_token}}"
      }
    ],
    "url": {
      "raw": "{{base_url}}/tickets/{{customer_ticket_id}}",
      "host": ["{{base_url}}"],
      "path": ["tickets", "{{customer_ticket_id}}"]
    }
  }
},
{
  "name": "Get Ticket - Agent (Any)",
  "request": {
    "method": "GET",
    "header": [
      {
        "key": "Authorization",
        "value": "Bearer {{agent_token}}"
      }
    ],
    "url": {
      "raw": "{{base_url}}/tickets/{{any_ticket_id}}",
      "host": ["{{base_url}}"],
      "path": ["tickets", "{{any_ticket_id}}"]
    }
  }
},
{
  "name": "Get Ticket - Manager (Any)",
  "request": {
    "method": "GET",
    "header": [
      {
        "key": "Authorization",
        "value": "Bearer {{manager_token}}"
      }
    ],
    "url": {
      "raw": "{{base_url}}/tickets/{{any_ticket_id}}",
      "host": ["{{base_url}}"],
      "path": ["tickets", "{{any_ticket_id}}"]
    }
  }
}
```

---

## Security Considerations

### ✅ Implemented Security Measures

1. **Role-Based Access Control (RBAC)**
   - Customers restricted to own tickets
   - Agents can view all tickets for support purposes
   - Managers have full visibility

2. **JWT Token Validation**
   - All requests require valid JWT tokens
   - Token expiration enforced
   - Role extracted from token claims

3. **Permission Enforcement**
   - Customer ownership verified before granting access
   - 403 Forbidden returned for unauthorized access attempts

4. **Input Validation**
   - Ticket ID validated as integer
   - Non-existent tickets return 404

### 🔒 Best Practices

- Always use HTTPS in production
- Tokens should have reasonable expiration times
- Log access attempts for security auditing
- Implement rate limiting to prevent abuse

---

## Migration Notes

### Breaking Changes

⚠️ **None** - This is a backward-compatible change

The endpoint still works exactly the same for customers. Added functionality for agents and managers does not affect existing customer integrations.

### Frontend Updates Required

If you have separate frontends for different roles:

1. **Customer Portal**: No changes required ✅
2. **Agent Dashboard**: Update to use this endpoint instead of manager endpoint
3. **Manager Dashboard**: Can now use this endpoint for ticket viewing

---

## Summary

### What Changed

- ✅ Added multi-role authentication support
- ✅ Created `get_current_user()` dependency for flexible auth
- ✅ Updated endpoint to check role-based permissions
- ✅ Agents and managers can now view any ticket
- ✅ Customers still restricted to own tickets only

### Benefits

- 🎯 **Unified Endpoint**: Single endpoint for all roles
- 🔒 **Secure**: Proper permission checks based on role
- 🚀 **Flexible**: Easily extensible for future roles
- 📦 **Backward Compatible**: No breaking changes

### Quick Reference

| Role | Token From | Can View | Permission Check |
|------|-----------|----------|------------------|
| Customer | `/auth/login` | Own tickets only | `ticket.customerID == user_id` |
| Agent | `/auth/agent-login` | All tickets | No check needed |
| Manager | `/auth/manager-login` | All tickets | No check needed |

---

**Last Updated:** October 19, 2025  
**Version:** 2.0  
**Endpoint:** `GET /api/v1/tickets/{ticket_id}`
