# Manager API - Ticket Details Endpoint

## Get Ticket Details

Retrieve comprehensive information about a specific ticket including customer details, assigned agent, AI responses, and attachments.

---

## Endpoint

**GET /manager/tickets/{ticket_id}**

---

## Description

Allows managers to view complete details of any ticket in the system, including:
- Ticket information (ID, description, status, timestamps)
- Customer information (name, email, phone)
- Assigned agent information (if assigned)
- AI response history
- File attachments

---

## Authentication

**Required:** Manager JWT token

**Headers:**
```
Authorization: Bearer {manager_token}
```

---

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ticket_id` | integer | Yes | The unique identifier of the ticket |

---

## Request Example

```http
GET /api/v1/manager/tickets/101
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Response

### Success (200 OK)

```json
{
  "ticket": {
    "ticketID": 101,
    "customerID": 5,
    "supportAgentID": 2,
    "issueDescription": "Unable to login to my account. Getting error 'Invalid credentials' even though password is correct.",
    "status": "In Progress",
    "createdAt": "2025-10-19T10:30:00Z",
    "resolvedAt": null
  },
  "customer": {
    "customerID": 5,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "555-0123"
  },
  "agent": {
    "supportagentid": 2,
    "firstname": "Jane",
    "lastname": "Smith",
    "email": "jane.smith@company.com",
    "specialization": "Technical Support"
  },
  "aiResponses": [
    {
      "responseID": 1,
      "generatedText": "Based on the error message, this could be a password reset issue. I recommend...",
      "confidenceScore": 0.87,
      "timestamp": "2025-10-19T10:35:00Z"
    },
    {
      "responseID": 2,
      "generatedText": "After reviewing the account, it appears the account may be locked due to...",
      "confidenceScore": 0.92,
      "timestamp": "2025-10-19T11:00:00Z"
    }
  ],
  "attachments": [
    {
      "attachmentID": 1,
      "fileType": "image/png",
      "filePath": "/uploads/tickets/101/screenshot.png",
      "transcriptionText": null
    }
  ]
}
```

### Unassigned Ticket (agent is null)

```json
{
  "ticket": {
    "ticketID": 102,
    "customerID": 7,
    "supportAgentID": null,
    "issueDescription": "Payment processing error",
    "status": "Open",
    "createdAt": "2025-10-19T14:20:00Z",
    "resolvedAt": null
  },
  "customer": {
    "customerID": 7,
    "firstName": "Sarah",
    "lastName": "Johnson",
    "email": "sarah.j@example.com",
    "phone": "555-0456"
  },
  "agent": null,
  "aiResponses": [],
  "attachments": []
}
```

### Error (404 Not Found)

```json
{
  "detail": "Ticket with ID 999 not found"
}
```

---

## TypeScript Types

```typescript
interface TicketDetails {
  ticket: {
    ticketID: number;
    customerID: number;
    supportAgentID: number | null;
    issueDescription: string;
    status: string;
    createdAt: string;
    resolvedAt: string | null;
  };
  customer: {
    customerID: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  } | null;
  agent: {
    supportagentid: number;
    firstname: string;
    lastname: string;
    email: string;
    specialization?: string;
  } | null;
  aiResponses: AIResponse[];
  attachments: Attachment[];
}

interface AIResponse {
  responseID: number;
  generatedText: string;
  confidenceScore: number;
  timestamp: string;
}

interface Attachment {
  attachmentID: number;
  fileType: string;
  filePath: string;
  transcriptionText?: string;
}
```

---

## JavaScript/TypeScript Usage

### API Service Method

```typescript
// services/managerApi.ts
class ManagerAPI {
  async getTicketDetails(ticketId: number): Promise<TicketDetails> {
    const response = await fetch(
      `${BASE_URL}/manager/tickets/${ticketId}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Ticket not found');
      }
      throw new Error('Failed to fetch ticket details');
    }

    return response.json();
  }
}
```

### React Component Example

```typescript
// components/TicketDetailsPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { managerApi } from '../services/managerApi';

interface TicketDetailsProps {}

export const TicketDetailsPage: React.FC<TicketDetailsProps> = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [details, setDetails] = useState<TicketDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTicketDetails();
  }, [ticketId]);

  const loadTicketDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await managerApi.getTicketDetails(parseInt(ticketId!));
      setDetails(data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load ticket details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading ticket details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!details) return <div>No data available</div>;

  return (
    <div className="ticket-details">
      {/* Ticket Information */}
      <section className="ticket-info">
        <h2>Ticket #{details.ticket.ticketID}</h2>
        <div className="status-badge">{details.ticket.status}</div>
        <p className="issue-description">{details.ticket.issueDescription}</p>
        <div className="metadata">
          <p>Created: {new Date(details.ticket.createdAt).toLocaleString()}</p>
          {details.ticket.resolvedAt && (
            <p>Resolved: {new Date(details.ticket.resolvedAt).toLocaleString()}</p>
          )}
        </div>
      </section>

      {/* Customer Information */}
      {details.customer && (
        <section className="customer-info">
          <h3>Customer Information</h3>
          <p><strong>Name:</strong> {details.customer.firstName} {details.customer.lastName}</p>
          <p><strong>Email:</strong> {details.customer.email}</p>
          {details.customer.phone && (
            <p><strong>Phone:</strong> {details.customer.phone}</p>
          )}
        </section>
      )}

      {/* Agent Information */}
      <section className="agent-info">
        <h3>Assigned Agent</h3>
        {details.agent ? (
          <div>
            <p><strong>Name:</strong> {details.agent.firstname} {details.agent.lastname}</p>
            <p><strong>Email:</strong> {details.agent.email}</p>
            <p><strong>Specialization:</strong> {details.agent.specialization || 'N/A'}</p>
          </div>
        ) : (
          <p className="unassigned">Not assigned to any agent</p>
        )}
      </section>

      {/* AI Responses */}
      <section className="ai-responses">
        <h3>AI Response History</h3>
        {details.aiResponses.length > 0 ? (
          <div className="responses-list">
            {details.aiResponses.map(response => (
              <div key={response.responseID} className="ai-response-card">
                <div className="response-header">
                  <span className="timestamp">
                    {new Date(response.timestamp).toLocaleString()}
                  </span>
                  <span className="confidence">
                    Confidence: {(response.confidenceScore * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="response-text">{response.generatedText}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No AI responses yet</p>
        )}
      </section>

      {/* Attachments */}
      <section className="attachments">
        <h3>Attachments</h3>
        {details.attachments.length > 0 ? (
          <ul className="attachments-list">
            {details.attachments.map(att => (
              <li key={att.attachmentID}>
                <a href={att.filePath} target="_blank" rel="noopener noreferrer">
                  {att.fileType} - View File
                </a>
                {att.transcriptionText && (
                  <p className="transcription">{att.transcriptionText}</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No attachments</p>
        )}
      </section>
    </div>
  );
};
```

---

## PowerShell Example

```powershell
# Get ticket details
$token = "your_manager_token_here"
$ticketId = 101

$headers = @{
    Authorization = "Bearer $token"
}

$details = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/manager/tickets/$ticketId" -Headers $headers

# Display ticket information
Write-Host "Ticket #$($details.ticket.ticketID)"
Write-Host "Status: $($details.ticket.status)"
Write-Host "Issue: $($details.ticket.issueDescription)"
Write-Host ""
Write-Host "Customer: $($details.customer.firstName) $($details.customer.lastName)"
Write-Host "Email: $($details.customer.email)"
Write-Host ""

if ($details.agent) {
    Write-Host "Assigned to: $($details.agent.firstname) $($details.agent.lastname)"
} else {
    Write-Host "Not assigned to any agent"
}

Write-Host ""
Write-Host "AI Responses: $($details.aiResponses.Count)"
Write-Host "Attachments: $($details.attachments.Count)"
```

---

## Use Cases

### 1. Ticket Review Dashboard
View complete ticket context for quality assurance:
```typescript
const reviewTicket = async (ticketId: number) => {
  const details = await managerApi.getTicketDetails(ticketId);
  
  // Check if AI response was helpful
  if (details.aiResponses.length > 0) {
    const avgConfidence = details.aiResponses.reduce(
      (sum, r) => sum + r.confidenceScore, 0
    ) / details.aiResponses.length;
    
    console.log(`AI Average Confidence: ${(avgConfidence * 100).toFixed(1)}%`);
  }
};
```

### 2. Ticket Assignment
View ticket before assigning to agent:
```typescript
const assignTicketToAgent = async (ticketId: number, agentId: number) => {
  // First, get ticket details
  const details = await managerApi.getTicketDetails(ticketId);
  
  // Check if already assigned
  if (details.agent) {
    const confirm = window.confirm(
      `This ticket is already assigned to ${details.agent.firstname}. Reassign?`
    );
    if (!confirm) return;
  }
  
  // Assign ticket
  await managerApi.assignTicket(ticketId, agentId);
};
```

### 3. Customer Support History
View all details when customer calls:
```typescript
const handleCustomerInquiry = async (ticketId: number) => {
  const details = await managerApi.getTicketDetails(ticketId);
  
  // Show summary
  return {
    customer: `${details.customer.firstName} ${details.customer.lastName}`,
    status: details.ticket.status,
    assignedAgent: details.agent?.firstname || 'Unassigned',
    hasAIResponse: details.aiResponses.length > 0,
    hasAttachments: details.attachments.length > 0
  };
};
```

---

## Error Handling

```typescript
try {
  const details = await managerApi.getTicketDetails(ticketId);
  // Process details
} catch (error) {
  if (error.message === 'Ticket not found') {
    // Show 404 message
    showError('Ticket not found. It may have been deleted.');
  } else if (error.status === 401) {
    // Redirect to login
    window.location.href = '/login';
  } else if (error.status === 403) {
    // Show permission error
    showError('You do not have permission to view this ticket.');
  } else {
    // Generic error
    showError('Failed to load ticket details. Please try again.');
  }
}
```

---

## Response Fields Explained

### Ticket Object
- `ticketID`: Unique identifier
- `customerID`: ID of the customer who created the ticket
- `supportAgentID`: ID of assigned agent (null if unassigned)
- `issueDescription`: Full description of the issue
- `status`: Current status (Open, In Progress, Resolved, Closed, Escalated)
- `createdAt`: When the ticket was created (ISO 8601)
- `resolvedAt`: When resolved (ISO 8601, null if not resolved)

### Customer Object
- Contains customer details (may be null if customer was deleted)

### Agent Object
- Contains assigned agent details (null if unassigned)

### aiResponses Array
- List of AI-generated responses in chronological order (newest first)
- Each response includes confidence score (0.0 to 1.0)

### attachments Array
- List of files attached to the ticket
- May include transcribed text for audio/document files

---

## Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Ticket details retrieved successfully |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Not a manager account |
| 404 | Not Found | Ticket with specified ID does not exist |
| 500 | Internal Server Error | Server-side error occurred |

---

## Postman Example

**Request:**
```
GET http://localhost:8000/api/v1/manager/tickets/101
Authorization: Bearer {{manager_token}}
```

**Tests Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has ticket details", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('ticket');
    pm.expect(jsonData).to.have.property('customer');
    pm.expect(jsonData).to.have.property('agent');
    pm.expect(jsonData).to.have.property('aiResponses');
    pm.expect(jsonData).to.have.property('attachments');
});

pm.test("Ticket has required fields", function () {
    var ticket = pm.response.json().ticket;
    pm.expect(ticket).to.have.property('ticketID');
    pm.expect(ticket).to.have.property('status');
    pm.expect(ticket).to.have.property('issueDescription');
});
```

---

## Summary

**Endpoint:** `GET /manager/tickets/{ticket_id}`

**Purpose:** View complete ticket details including customer info, agent assignment, AI responses, and attachments

**Authentication:** Manager JWT token required

**Returns:**
- Ticket information
- Customer details
- Agent details (if assigned)
- AI response history
- File attachments

**Use for:**
- Quality assurance reviews
- Customer support inquiries
- Ticket assignment decisions
- Performance monitoring
- Issue resolution tracking

---

**Last Updated:** October 19, 2025  
**Version:** 1.2  
**Endpoint Type:** Read-only (GET)
