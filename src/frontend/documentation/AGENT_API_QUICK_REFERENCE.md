# Agent API - Quick Reference Guide

## Quick Start

### 1. Login
```typescript
POST /api/v1/auth/agent-login
{
  "email": "agent@company.com",
  "password": "password123"
}
```

### 2. Get Tickets
```typescript
GET /api/v1/agent/tickets
Authorization: Bearer {token}
```

### 3. Resolve Ticket
```typescript
POST /api/v1/agent/tickets/{id}/resolve
Authorization: Bearer {token}
{
  "status": "Resolved",
  "resolution_notes": "Issue fixed"
}
```

---

## All Endpoints at a Glance

### 🔐 Authentication
```
POST   /auth/agent-login                    - Login agent
```

### 🎫 Core Ticket Management
```
GET    /agent/tickets                       - Get my tickets
GET    /agent/tickets/{ticket_id}           - Get ticket details
PUT    /agent/tickets/{ticket_id}/status    - Update status
POST   /agent/tickets/{ticket_id}/resolve   - Resolve ticket
POST   /agent/tickets/{ticket_id}/notes     - Add internal note
POST   /agent/tickets/{ticket_id}/communicate - Message customer
```

### 🤖 AI Collaboration
```
GET    /agent/tickets/ai-referred           - AI-referred tickets
POST   /agent/tickets/{ticket_id}/takeover  - Take over from AI
POST   /agent/tickets/{ticket_id}/escalate  - Escalate to manager
POST   /agent/tickets/{ticket_id}/ai-assist - Request AI help
```

### 📊 Information Retrieval
```
GET    /agent/customers/{id}/history        - Customer history
GET    /agent/knowledge-base/search         - Search KB
```

### 💡 AI Feedback
```
POST   /agent/ai-responses/{id}/feedback    - Provide feedback
POST   /agent/ai-responses/{id}/correct     - Correct AI response
POST   /agent/ai-responses/{id}/rate        - Rate AI response
```

### 👤 Profile
```
GET    /agent/profile                       - Get my profile
PUT    /agent/profile                       - Update profile
```

---

## Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |

---

## TypeScript Quick Types

```typescript
interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID?: number;
  issueDescription: string;
  status: string;
  createdAt: string;
  resolvedAt?: string;
}

interface TicketStatusUpdate {
  status: string;
  resolution_notes?: string;
}
```

---

## React Hook Example

```typescript
function useAgentTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await agentApi.getMyTickets();
      setTickets(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTickets(); }, []);

  return { tickets, loading, reload: loadTickets };
}
```

---

## Error Handling

```typescript
try {
  await agentApi.resolveTicket(id, notes);
} catch (error) {
  if (error.status === 401) {
    // Redirect to login
  } else if (error.status === 404) {
    // Show "not found" message
  } else {
    // Show generic error
  }
}
```

---

## PowerShell One-Liner

```powershell
# Login and get tickets
$token = (Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/agent-login" -Method Post -Body (@{email="agent@company.com";password="pass123"} | ConvertTo-Json) -ContentType "application/json").access_token
$tickets = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/agent/tickets" -Headers @{Authorization="Bearer $token"}
$tickets | Format-Table ticketID, status, issueDescription
```

---

## Base URL

Development: `http://localhost:8000/api/v1`  
Production: `https://api.yourcompany.com/api/v1`

---

## Authentication Header

All requests (except login) require:
```
Authorization: Bearer {access_token}
```

---

## Pagination

```
?skip=0&limit=50
```

Max limit: 200

---

**📄 Full Documentation:** See `AGENT_API_DOCUMENTATION.md`  
**🧪 Postman Collection:** Import from documentation  
**💬 Support:** #agent-api-support
