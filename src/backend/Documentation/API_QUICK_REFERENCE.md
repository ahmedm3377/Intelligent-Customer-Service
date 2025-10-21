# Manager API - Quick Reference Guide

**Base URL:** `http://localhost:8000/api/v1`

---

## Authentication

### Register Manager
```http
POST /auth/agent-register
Content-Type: application/json

{
  "firstname": "John",
  "lastname": "Manager",
  "email": "john@company.com",
  "password": "secure123",
  "specialization": "manager",
  "isactive": true
}
```

### Login
```http
POST /auth/manager-login
Content-Type: application/json

{
  "email": "john@company.com",
  "password": "secure123"
}

Response: { "access_token": "...", "token_type": "bearer" }
```

---

## Agent Management

**All endpoints require:** `Authorization: Bearer {token}`

### Create Agent
```http
POST /manager/agents
{
  "firstname": "Jane",
  "lastname": "Smith",
  "email": "jane@company.com",
  "password": "password123",
  "specialization": "Technical Support",
  "isactive": true
}
```

### Get All Agents
```http
GET /manager/agents?skip=0&limit=100&active_only=true
```

### Get Agent by ID
```http
GET /manager/agents/{agent_id}
```

### Update Agent
```http
PUT /manager/agents/{agent_id}
{
  "specialization": "Senior Technical Support",
  "isactive": true
}
```

### Delete Agent
```http
DELETE /manager/agents/{agent_id}
```

---

## Ticket Management

### Get All Tickets
```http
GET /manager/tickets?skip=0&limit=100&status_filter=Open
```

### Get Escalated Tickets
```http
GET /manager/tickets/escalated?skip=0&limit=50
```

### Assign Ticket
```http
POST /manager/tickets/{ticket_id}/assign/{agent_id}
```

### Review AI Responses
```http
GET /manager/ai-responses?ticket_id=101&skip=0&limit=10
```

---

## System Configuration

### Configure Tool
```http
POST /manager/tools/configure
{
  "tool_name": "knowledge_base_search",
  "config": { "endpoint": "...", "api_key": "..." }
}
```

### Enable/Disable Tool
```http
POST /manager/tools/enable
{ "tool_name": "knowledge_base_search" }

POST /manager/tools/disable
{ "tool_name": "knowledge_base_search" }
```

---

## Metrics & Reporting

### System Metrics
```http
GET /manager/metrics?start_date=2025-10-01T00:00:00Z&end_date=2025-10-19T23:59:59Z
```

### Agent Performance
```http
GET /manager/metrics/agent/{agent_id}?start_date=2025-10-01T00:00:00Z
```

---

## JavaScript/TypeScript Examples

### Login
```typescript
const response = await fetch('http://localhost:8000/api/v1/auth/manager-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'john@company.com', password: 'secure123' })
});
const { access_token } = await response.json();
localStorage.setItem('token', access_token);
```

### Get Agents
```typescript
const token = localStorage.getItem('token');
const response = await fetch('http://localhost:8000/api/v1/manager/agents', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const agents = await response.json();
```

### Create Agent
```typescript
const response = await fetch('http://localhost:8000/api/v1/manager/agents', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    firstname: 'Jane',
    lastname: 'Smith',
    email: 'jane@company.com',
    password: 'password123',
    specialization: 'Technical Support',
    isactive: true
  })
});
const newAgent = await response.json();
```

### Get Metrics
```typescript
const response = await fetch('http://localhost:8000/api/v1/manager/metrics', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const metrics = await response.json();
console.log(`Total Tickets: ${metrics.total_tickets}`);
console.log(`Active Agents: ${metrics.active_agents}`);
```

---

## Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process response data |
| 201 | Created | Resource created successfully |
| 204 | No Content | Deletion successful |
| 400 | Bad Request | Check request body/parameters |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Not a manager - check credentials |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Contact backend team |

---

## TypeScript Types

```typescript
interface Agent {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
  isactive: boolean;
}

interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID: number | null;
  issueDescription: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

interface Metrics {
  total_tickets: number;
  tickets_by_status: Record<string, number>;
  average_resolution_time_hours: number;
  agent_count: number;
  active_agents: number;
  ai_response_accuracy: number;
  customer_satisfaction_score: number;
}
```

---

## Common Patterns

### Pagination
```typescript
const [page, setPage] = useState(0);
const limit = 20;

const loadData = async () => {
  const response = await fetch(
    `${baseUrl}/manager/agents?skip=${page * limit}&limit=${limit}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await response.json();
  return data;
};
```

### Error Handling
```typescript
try {
  const response = await fetch(url, options);
  if (!response.ok) {
    if (response.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    }
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
  // Process data
} catch (error) {
  console.error('API Error:', error);
  // Show error message to user
}
```

### Date Formatting
```typescript
// Backend expects ISO 8601
const startDate = new Date('2025-10-01').toISOString();
const endDate = new Date().toISOString();

// Display dates from backend
const createdAt = new Date(ticket.createdAt);
console.log(createdAt.toLocaleDateString());
```

---

## Testing Tips

1. **Use Postman/Thunder Client:**
   - Import endpoints from `http://localhost:8000/openapi.json`
   - Save token as environment variable
   - Test all endpoints before frontend integration

2. **Check API Docs:**
   - Interactive docs: `http://localhost:8000/docs`
   - Try endpoints directly in browser

3. **Monitor Network Tab:**
   - Check request/response in browser DevTools
   - Verify Authorization header is sent
   - Check for CORS errors

4. **Common Issues:**
   - Missing Authorization header → 401 error
   - Wrong token → 401 error
   - Not a manager → 403 error
   - Invalid JSON → 400 error

---

**Full Documentation:** See `FRONTEND_API_DOCUMENTATION.md`  
**API Docs:** http://localhost:8000/docs  
**Last Updated:** October 19, 2025
