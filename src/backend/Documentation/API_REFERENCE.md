# API Reference - Manager & Agent Endpoints

## Base URL
```
http://localhost:8000/api/v1
```

---

## 🔐 Authentication

### Customer Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "password123"
}

Response 200:
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer"
}
```

### Agent Login
```http
POST /auth/agent-login
Content-Type: application/json

{
  "email": "agent@example.com",
  "password": "agentpass"
}
```

### Manager Login
```http
POST /auth/manager-login
Content-Type: application/json

{
  "email": "manager@example.com",
  "password": "managerpass"
}
```

---

## 👔 Manager Endpoints

### Agent Management

#### Create Agent
```http
POST /manager/agents
Authorization: Bearer {manager_token}
Content-Type: application/json

{
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "password": "securepass",
  "specialization": "Technical Support",
  "isactive": true
}

Response 201:
{
  "supportagentid": 1,
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

#### Get Agent
```http
GET /manager/agents/{agent_id}
Authorization: Bearer {manager_token}

Response 200:
{
  "supportagentid": 1,
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

#### List All Agents
```http
GET /manager/agents?skip=0&limit=100&active_only=false
Authorization: Bearer {manager_token}

Response 200:
[
  {
    "supportagentid": 1,
    "firstname": "John",
    "lastname": "Doe",
    "email": "john@example.com",
    "specialization": "Technical Support",
    "isactive": true
  }
]
```

#### Update Agent
```http
PUT /manager/agents/{agent_id}
Authorization: Bearer {manager_token}
Content-Type: application/json

{
  "firstname": "John",
  "lastname": "Smith",
  "specialization": "Senior Technical Support"
}

Response 200: {agent_object}
```

#### Delete Agent (Soft Delete)
```http
DELETE /manager/agents/{agent_id}
Authorization: Bearer {manager_token}

Response 204: No Content
```

### Ticket Oversight

#### Get Escalated Tickets
```http
GET /manager/tickets/escalated?skip=0&limit=50
Authorization: Bearer {manager_token}

Response 200:
[
  {
    "ticketID": 123,
    "customerID": 456,
    "supportAgentID": 1,
    "issueDescription": "Complex billing issue...",
    "status": "Escalated",
    "createdAt": "2025-10-15T10:30:00",
    "resolvedAt": null
  }
]
```

#### Get All Tickets
```http
GET /manager/tickets?skip=0&limit=100&status_filter=Resolved
Authorization: Bearer {manager_token}

Response 200: [{ticket}, {ticket}, ...]
```

#### Review AI Responses
```http
GET /manager/ai-responses?ticket_id=123&skip=0&limit=50
Authorization: Bearer {manager_token}

Response 200:
[
  {
    "aiResponseID": 1,
    "ticketID": 123,
    "generatedText": "I understand you're having issues...",
    "confidenceScore": 0.85,
    "timestamp": "2025-10-18T14:22:00"
  }
]
```

#### Assign Ticket to Agent
```http
POST /manager/tickets/{ticket_id}/assign/{agent_id}
Authorization: Bearer {manager_token}

Response 200:
{
  "ticketID": 123,
  "supportAgentID": 1,
  "status": "Assigned",
  "message": "Ticket 123 assigned to agent 1"
}
```

### System Configuration

#### Configure Tool
```http
POST /manager/tools/configure
Authorization: Bearer {manager_token}
Content-Type: application/json

{
  "tool_name": "billing_api",
  "config": {
    "api_key": "sk_...",
    "endpoint": "https://api.billing.com",
    "enabled": true
  }
}

Response 200:
{
  "success": true,
  "tool_name": "billing_api",
  "message": "Tool configured successfully"
}
```

#### Enable/Disable Tool
```http
POST /manager/tools/enable
Authorization: Bearer {manager_token}
Content-Type: application/json

{
  "tool_name": "billing_api"
}

Response 200:
{
  "success": true,
  "tool_name": "billing_api",
  "enabled": true
}
```

### Performance & Reporting

#### Get System Metrics
```http
GET /manager/metrics?start_date=2025-10-01T00:00:00&end_date=2025-10-18T23:59:59
Authorization: Bearer {manager_token}

Response 200:
{
  "period": {
    "start_date": "2025-10-01T00:00:00",
    "end_date": "2025-10-18T23:59:59"
  },
  "ticket_metrics": {
    "total_volume": 150,
    "status_distribution": {
      "Open": 20,
      "In Progress": 30,
      "Resolved": 95,
      "Escalated": 5
    },
    "average_resolution_time_hours": 24.5
  },
  "agent_metrics": {
    "agent_workload": [
      {
        "agent_id": 1,
        "name": "John Doe",
        "ticket_count": 45
      }
    ]
  },
  "ai_metrics": {
    "total_ai_responses": 200,
    "average_confidence_score": 0.85
  }
}
```

#### Get Agent Performance
```http
GET /manager/metrics/agent/{agent_id}?start_date=2025-10-01&end_date=2025-10-18
Authorization: Bearer {manager_token}

Response 200:
{
  "agent": {
    "id": 1,
    "name": "John Doe",
    "specialization": "Technical Support"
  },
  "period": {
    "start_date": "2025-10-01T00:00:00",
    "end_date": "2025-10-18T23:59:59"
  },
  "metrics": {
    "total_tickets": 45,
    "resolved_tickets": 40,
    "average_resolution_time_hours": 22.3,
    "resolution_rate": 0.889
  }
}
```

---

## 👨‍💼 Support Agent Endpoints

### Ticket Management

#### Get My Tickets
```http
GET /agent/tickets?skip=0&limit=50&status_filter=In Progress
Authorization: Bearer {agent_token}

Response 200:
[
  {
    "ticketID": 123,
    "customerID": 456,
    "issueDescription": "Cannot login to account",
    "status": "In Progress",
    "createdAt": "2025-10-18T10:30:00",
    "resolvedAt": null
  }
]
```

#### Get Ticket Details
```http
GET /agent/tickets/{ticket_id}
Authorization: Bearer {agent_token}

Response 200:
{
  "ticketID": 123,
  "customerID": 456,
  "supportAgentID": 1,
  "issueDescription": "Cannot login to account. Error message: 'Invalid credentials'",
  "status": "In Progress",
  "createdAt": "2025-10-18T10:30:00",
  "resolvedAt": null
}
```

#### Update Ticket Status
```http
PUT /agent/tickets/{ticket_id}/status
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "status": "In Progress",
  "resolution_notes": "Investigating the issue. Checked logs."
}

Response 200:
{
  "ticketID": 123,
  "status": "In Progress",
  "resolvedAt": null,
  "message": "Ticket status updated successfully"
}
```

#### Resolve Ticket
```http
POST /agent/tickets/{ticket_id}/resolve
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "status": "Resolved",
  "resolution_notes": "Password reset link sent. User can now login successfully."
}

Response 200:
{
  "ticketID": 123,
  "status": "Resolved",
  "resolvedAt": "2025-10-18T15:45:00",
  "message": "Ticket resolved successfully"
}
```

#### Add Internal Note
```http
POST /agent/tickets/{ticket_id}/notes
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "note": "Customer called back. Issue persists. Will escalate if not resolved by EOD."
}

Response 200:
{
  "ticketID": 123,
  "message": "Internal note added successfully"
}
```

#### Communicate with Customer
```http
POST /agent/tickets/{ticket_id}/communicate
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "message": "Hello! We've identified the issue and are working on a fix. You should be able to login within the next hour."
}

Response 200:
{
  "success": true,
  "customer_email": "customer@example.com",
  "message": "Hello! We've identified...",
  "timestamp": "2025-10-18T15:30:00"
}
```

### AI Collaboration

#### Get AI-Referred Tickets
```http
GET /agent/tickets/ai-referred?skip=0&limit=50
Authorization: Bearer {agent_token}

Response 200:
[
  {
    "ticketID": 789,
    "customerID": 101,
    "issueDescription": "Complex billing discrepancy...",
    "status": "AI Referred",
    "createdAt": "2025-10-18T12:00:00"
  }
]
```

#### Take Over from AI
```http
POST /agent/tickets/{ticket_id}/takeover
Authorization: Bearer {agent_token}

Response 200:
{
  "ticketID": 789,
  "supportAgentID": 1,
  "status": "In Progress",
  "message": "Agent 1 has taken over ticket 789"
}
```

#### Escalate to Manager
```http
POST /agent/tickets/{ticket_id}/escalate
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "escalation_reason": "Requires policy exception approval for refund amount exceeding $500"
}

Response 200:
{
  "ticketID": 123,
  "status": "Escalated",
  "message": "Ticket 123 escalated to manager"
}
```

#### Request AI Assistance
```http
POST /agent/tickets/{ticket_id}/ai-assist
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "query": "What are the standard troubleshooting steps for login issues?"
}

Response 200:
{
  "success": true,
  "ticket_id": 123,
  "query": "What are the standard...",
  "ai_suggestion": "AI assistance feature will be implemented with LangGraph integration",
  "timestamp": "2025-10-18T15:35:00"
}
```

### Information Retrieval

#### Get Customer History
```http
GET /agent/customers/{customer_id}/history
Authorization: Bearer {agent_token}

Response 200:
{
  "customer": {
    "id": 456,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "customer"
  },
  "ticket_history": [
    {
      "ticket_id": 100,
      "issue": "Password reset request",
      "status": "Resolved",
      "created_at": "2025-10-10T10:00:00",
      "resolved_at": "2025-10-10T10:15:00"
    },
    {
      "ticket_id": 123,
      "issue": "Cannot login to account",
      "status": "Resolved",
      "created_at": "2025-10-18T10:30:00",
      "resolved_at": "2025-10-18T15:45:00"
    }
  ],
  "total_tickets": 2,
  "resolved_tickets": 2
}
```

#### Search Knowledge Base
```http
GET /agent/knowledge-base/search?query=password reset
Authorization: Bearer {agent_token}

Response 200:
{
  "query": "password reset",
  "results": [
    {
      "title": "Knowledge Base Integration Pending",
      "content": "Search results for: password reset",
      "relevance_score": 0.0
    }
  ]
}
```

### AI Feedback

#### Provide Feedback
```http
POST /agent/ai-responses/{ai_response_id}/feedback
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "feedback_type": "needs_improvement",
  "feedback_notes": "Response was too technical for non-technical customer",
  "corrected_response": "Let me help you reset your password. Here's what you need to do..."
}

Response 200:
{
  "success": true,
  "feedback": {
    "ai_response_id": 1,
    "agent_id": 1,
    "feedback_type": "needs_improvement",
    "feedback_notes": "Response was too technical...",
    "corrected_response": "Let me help you...",
    "original_response": "Navigate to the authentication portal...",
    "timestamp": "2025-10-18T16:00:00"
  },
  "message": "Feedback recorded for AI model improvement"
}
```

#### Correct AI Response
```http
POST /agent/ai-responses/{ai_response_id}/correct
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "feedback_type": "corrected",
  "feedback_notes": "Simplified language for better customer understanding",
  "corrected_response": "I can help with that! Click 'Forgot Password' on the login page."
}

Response 200:
{
  "success": true,
  "feedback": {...},
  "message": "Feedback recorded for AI model improvement"
}
```

#### Rate AI Response
```http
POST /agent/ai-responses/{ai_response_id}/rate
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "rating": 4,
  "notes": "Good response, could be more concise"
}

Response 200:
{
  "success": true,
  "feedback": {
    "ai_response_id": 1,
    "agent_id": 1,
    "feedback_type": "positive",
    "feedback_notes": "Rating: 4/5 - Good response, could be more concise",
    "timestamp": "2025-10-18T16:05:00"
  },
  "message": "Feedback recorded for AI model improvement"
}
```

### Profile Management

#### Get My Profile
```http
GET /agent/profile
Authorization: Bearer {agent_token}

Response 200:
{
  "supportagentid": 1,
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

#### Update My Profile
```http
PUT /agent/profile
Authorization: Bearer {agent_token}
Content-Type: application/json

{
  "firstname": "John",
  "lastname": "Smith",
  "specialization": "Senior Technical Support"
}

Response 200:
{
  "supportAgentID": 1,
  "firstname": "John",
  "lastname": "Smith",
  "email": "john@example.com",
  "specialization": "Senior Technical Support",
  "message": "Profile updated successfully"
}
```

---

## 🔍 Query Parameters Reference

### Pagination
- `skip` (int): Number of records to skip (default: 0)
- `limit` (int): Maximum records to return (default varies by endpoint)

### Filtering
- `status_filter` (string): Filter tickets by status
- `active_only` (boolean): Show only active agents
- `ticket_id` (int): Filter AI responses by ticket

### Date Ranges
- `start_date` (datetime): Start of reporting period (ISO 8601)
- `end_date` (datetime): End of reporting period (ISO 8601)

---

## ⚠️ Error Responses

### 400 Bad Request
```json
{
  "detail": "Error message describing what went wrong"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials",
  "headers": {"WWW-Authenticate": "Bearer"}
}
```

### 403 Forbidden
```json
{
  "detail": "Insufficient permissions - Manager access required"
}
```

### 404 Not Found
```json
{
  "detail": "Agent with ID 123 not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "An internal error occurred"
}
```

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- All endpoints require authentication via Bearer token
- Rate limiting not yet implemented (consider for production)
- Pagination defaults may vary by endpoint
- Manager login requires `specialization` field to contain "manager" or "admin"

---

**API Version**: 1.0  
**Last Updated**: October 18, 2025
