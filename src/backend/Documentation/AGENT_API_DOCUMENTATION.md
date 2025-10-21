# Agent API Documentation
## Complete Frontend Integration Guide

**Version:** 1.0  
**Last Updated:** October 19, 2025  
**Base URL:** `http://localhost:8000/api/v1`

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Core Ticket Management](#core-ticket-management)
4. [AI Collaboration](#ai-collaboration)
5. [Information Retrieval](#information-retrieval)
6. [Data Feedback & AI Rating](#data-feedback--ai-rating)
7. [Agent Profile Management](#agent-profile-management)
8. [TypeScript Types](#typescript-types)
9. [React Examples](#react-examples)
10. [Error Handling](#error-handling)
11. [Testing Guide](#testing-guide)

---

## Overview

The Agent API provides comprehensive functionality for support agents to:
- ✅ Manage and resolve customer tickets
- 🤖 Collaborate with AI for ticket triage and resolution
- 📊 Access customer history and knowledge base
- 💬 Communicate with customers
- 📈 Provide feedback to improve AI performance
- 👤 Manage their profile and preferences

### Key Features

- **Role-Based Access**: All endpoints require agent authentication
- **RESTful Design**: Standard HTTP methods (GET, POST, PUT)
- **JSON Responses**: All responses in JSON format with camelCase fields
- **Error Handling**: Consistent error response structure
- **Pagination**: Support for large result sets

---

## Authentication

### Agent Login

**Endpoint:** `POST /api/v1/auth/agent-login`

Authenticates a support agent and returns a JWT access token.

#### Request

```json
{
  "email": "agent@company.com",
  "password": "securepassword123"
}
```

#### Response (200 OK)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

#### Error Responses

**401 Unauthorized** - Invalid credentials or inactive account
```json
{
  "detail": "Incorrect email or password"
}
```

#### TypeScript Example

```typescript
interface AgentLoginRequest {
  email: string;
  password: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

async function agentLogin(credentials: AgentLoginRequest): Promise<TokenResponse> {
  const response = await fetch('http://localhost:8000/api/v1/auth/agent-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json();
}
```

### Using the JWT Token

All agent endpoints require the JWT token in the Authorization header:

```
Authorization: Bearer {access_token}
```

---

## Core Ticket Management

### 1. Get My Tickets

**Endpoint:** `GET /api/v1/agent/tickets`

Retrieve all tickets assigned to the authenticated agent.

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip (pagination) |
| `limit` | integer | No | 50 | Maximum records to return (max: 200) |
| `status_filter` | string | No | null | Filter by ticket status |

#### Request Example

```
GET /api/v1/agent/tickets?skip=0&limit=20&status_filter=Open
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
[
  {
    "ticketID": 101,
    "customerID": 5,
    "issueDescription": "Unable to login to my account",
    "status": "In Progress",
    "createdAt": "2025-10-19T10:30:00",
    "resolvedAt": null
  },
  {
    "ticketID": 102,
    "customerID": 7,
    "issueDescription": "Payment processing error",
    "status": "Open",
    "createdAt": "2025-10-19T11:00:00",
    "resolvedAt": null
  }
]
```

---

### 2. Get Ticket Details

**Endpoint:** `GET /api/v1/agent/tickets/{ticket_id}`

Get detailed information about a specific ticket.

#### Request Example

```
GET /api/v1/agent/tickets/101
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
{
  "ticketID": 101,
  "customerID": 5,
  "supportAgentID": 2,
  "issueDescription": "Unable to login to my account. Getting error 'Invalid credentials'.",
  "status": "In Progress",
  "createdAt": "2025-10-19T10:30:00",
  "resolvedAt": null
}
```

#### Error (404 Not Found)

```json
{
  "detail": "Ticket with ID 999 not found"
}
```

---

### 3. Update Ticket Status

**Endpoint:** `PUT /api/v1/agent/tickets/{ticket_id}/status`

Update the status of a ticket with optional resolution notes.

#### Request Body

```json
{
  "status": "In Progress",
  "resolution_notes": "Investigating the issue with database team"
}
```

**Valid Status Values:**
- `Open`
- `In Progress`
- `Resolved`
- `Closed`
- `Escalated`

#### Response (200 OK)

```json
{
  "ticketID": 101,
  "status": "In Progress",
  "resolvedAt": null,
  "message": "Ticket status updated successfully"
}
```

---

### 4. Resolve Ticket

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/resolve`

Mark a ticket as resolved. Resolution notes are required.

#### Request Body

```json
{
  "status": "Resolved",
  "resolution_notes": "Password reset link sent to user's email. Issue confirmed resolved."
}
```

#### Response (200 OK)

```json
{
  "ticketID": 101,
  "status": "Resolved",
  "resolvedAt": "2025-10-19T14:30:00",
  "message": "Ticket resolved successfully"
}
```

#### Error (400 Bad Request)

```json
{
  "detail": "Resolution notes are required when resolving a ticket"
}
```

---

### 5. Add Internal Note

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/notes`

Add an internal note to a ticket (visible only to agents, not customers).

#### Request Body

```json
{
  "note": "Customer called back. Verified identity. Issue seems to be related to browser cache."
}
```

#### Response (200 OK)

```json
{
  "ticketID": 101,
  "message": "Internal note added successfully"
}
```

---

### 6. Communicate with Customer

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/communicate`

Send a message to the customer regarding their ticket.

#### Request Body

```json
{
  "message": "Hello! I've reset your password. Please check your email for the reset link."
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Communication sent successfully",
  "timestamp": "2025-10-19T14:35:00"
}
```

#### Error (400 Bad Request)

```json
{
  "success": false,
  "error": "Failed to send communication"
}
```

---

## AI Collaboration

### 7. Get AI-Referred Tickets

**Endpoint:** `GET /api/v1/agent/tickets/ai-referred`

Get tickets that have been referred by the AI system for human review.

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Pagination offset |
| `limit` | integer | No | 50 | Max records (max: 200) |

#### Request Example

```
GET /api/v1/agent/tickets/ai-referred?skip=0&limit=20
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
[
  {
    "ticketID": 105,
    "customerID": 12,
    "issueDescription": "Complex billing dispute requiring human judgment",
    "status": "AI Referred",
    "createdAt": "2025-10-19T09:00:00"
  }
]
```

---

### 8. Take Over from AI

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/takeover`

Take over a ticket that was being handled by the AI system.

#### Request Example

```
POST /api/v1/agent/tickets/105/takeover
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
{
  "ticketID": 105,
  "supportAgentID": 2,
  "status": "In Progress",
  "message": "Agent 2 has taken over ticket 105"
}
```

---

### 9. Escalate to Manager

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/escalate`

Escalate a ticket to manager level for higher-level support.

#### Request Body

```json
{
  "escalation_reason": "Customer is requesting refund beyond standard policy. Manager approval needed."
}
```

#### Response (200 OK)

```json
{
  "ticketID": 105,
  "status": "Escalated",
  "message": "Ticket 105 escalated to manager"
}
```

---

### 10. Request AI Assistance

**Endpoint:** `POST /api/v1/agent/tickets/{ticket_id}/ai-assist`

Request AI assistance for a specific ticket or query.

#### Request Body

```json
{
  "query": "What are the steps to resolve a billing dispute for a subscription cancellation?"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "aiResponse": "To resolve a billing dispute for subscription cancellation:\n1. Verify cancellation date\n2. Check billing cycle\n3. Calculate pro-rated refund\n4. Process refund through payment system",
  "confidence": 0.92,
  "sources": ["KB-1234", "Policy-56"]
}
```

#### Error (400 Bad Request)

```json
{
  "success": false,
  "error": "Failed to get AI assistance"
}
```

---

## Information Retrieval

### 11. Get Customer History

**Endpoint:** `GET /api/v1/agent/customers/{customer_id}/history`

Retrieve complete customer history including all tickets and interactions.

#### Request Example

```
GET /api/v1/agent/customers/5/history
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
{
  "customer": {
    "customerID": 5,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "555-0123"
  },
  "tickets": [
    {
      "ticketID": 101,
      "issueDescription": "Login issue",
      "status": "Resolved",
      "createdAt": "2025-10-19T10:30:00",
      "resolvedAt": "2025-10-19T14:30:00"
    },
    {
      "ticketID": 89,
      "issueDescription": "Password reset",
      "status": "Resolved",
      "createdAt": "2025-10-15T09:00:00",
      "resolvedAt": "2025-10-15T09:15:00"
    }
  ],
  "totalTickets": 2,
  "resolvedTickets": 2,
  "openTickets": 0
}
```

#### Error (404 Not Found)

```json
{
  "error": "Customer with ID 999 not found"
}
```

---

### 12. Search Knowledge Base

**Endpoint:** `GET /api/v1/agent/knowledge-base/search`

Search the internal knowledge base for solutions and documentation.

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | Yes | Search query (min 3 characters) |

#### Request Example

```
GET /api/v1/agent/knowledge-base/search?query=password reset
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
{
  "query": "password reset",
  "results": [
    {
      "id": "KB-1234",
      "title": "How to Reset Customer Password",
      "excerpt": "Step-by-step guide for resetting customer passwords...",
      "relevance": 0.95,
      "url": "/kb/password-reset"
    },
    {
      "id": "KB-5678",
      "title": "Password Policy Guidelines",
      "excerpt": "Company password policies and requirements...",
      "relevance": 0.78,
      "url": "/kb/password-policy"
    }
  ]
}
```

---

## Data Feedback & AI Rating

### 13. Provide AI Feedback

**Endpoint:** `POST /api/v1/agent/ai-responses/{ai_response_id}/feedback`

Provide feedback on AI-generated responses for model improvement.

#### Request Body

```json
{
  "feedback_type": "needs_improvement",
  "feedback_notes": "Response was too generic. Should include specific account verification steps.",
  "corrected_response": "To verify the account, please ask the customer for: 1) Email address, 2) Last 4 digits of phone, 3) Date of last transaction"
}
```

**Feedback Types:**
- `correct` - AI response was accurate
- `incorrect` - AI response was wrong
- `needs_improvement` - Response needs refinement

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Feedback recorded successfully",
  "feedbackID": 456
}
```

---

### 14. Correct AI Response

**Endpoint:** `POST /api/v1/agent/ai-responses/{ai_response_id}/correct`

Correct an AI-generated response (requires corrected text).

#### Request Body

```json
{
  "feedback_type": "incorrect",
  "feedback_notes": "Incorrect policy cited",
  "corrected_response": "According to updated Policy 2025-Q3, customers are eligible for full refund within 30 days, not 14 days."
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "AI response corrected successfully",
  "original_response": "Customers can get refund within 14 days...",
  "corrected_response": "According to updated Policy 2025-Q3..."
}
```

#### Error (400 Bad Request)

```json
{
  "detail": "corrected_response is required for correction"
}
```

---

### 15. Rate AI Response

**Endpoint:** `POST /api/v1/agent/ai-responses/{ai_response_id}/rate`

Rate an AI response on a scale of 1-5.

#### Request Body

```json
{
  "rating": 4,
  "notes": "Good response but could be more detailed"
}
```

**Rating Scale:**
- 1 - Very Poor
- 2 - Poor
- 3 - Average
- 4 - Good
- 5 - Excellent

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Rating recorded successfully",
  "averageRating": 4.2
}
```

---

## Agent Profile Management

### 16. Get My Profile

**Endpoint:** `GET /api/v1/agent/profile`

Get the authenticated agent's profile information.

#### Request Example

```
GET /api/v1/agent/profile
Authorization: Bearer {token}
```

#### Response (200 OK)

```json
{
  "supportagentid": 2,
  "firstname": "Jane",
  "lastname": "Smith",
  "email": "jane.smith@company.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

---

### 17. Update My Profile

**Endpoint:** `PUT /api/v1/agent/profile`

Update the authenticated agent's profile.

#### Request Body

```json
{
  "firstname": "Jane",
  "lastname": "Smith-Johnson",
  "specialization": "Senior Technical Support"
}
```

#### Response (200 OK)

```json
{
  "supportAgentID": 2,
  "firstname": "Jane",
  "lastname": "Smith-Johnson",
  "email": "jane.smith@company.com",
  "specialization": "Senior Technical Support",
  "message": "Profile updated successfully"
}
```

---

## TypeScript Types

Complete TypeScript interface definitions for type-safe frontend integration.

```typescript
// ==================== Authentication ====================

interface AgentLoginRequest {
  email: string;
  password: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

// ==================== Tickets ====================

interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID?: number;
  issueDescription: string;
  status: TicketStatus;
  createdAt: string;
  resolvedAt?: string;
}

type TicketStatus = 
  | 'Open' 
  | 'In Progress' 
  | 'Resolved' 
  | 'Closed' 
  | 'Escalated' 
  | 'AI Referred';

interface TicketStatusUpdate {
  status: TicketStatus;
  resolution_notes?: string;
}

interface InternalNote {
  note: string;
}

interface CustomerCommunication {
  message: string;
}

// ==================== AI Collaboration ====================

interface TicketEscalation {
  escalation_reason: string;
}

interface AIAssistanceRequest {
  query: string;
}

interface AIAssistanceResponse {
  success: boolean;
  aiResponse: string;
  confidence: number;
  sources: string[];
}

// ==================== AI Feedback ====================

interface AIFeedback {
  feedback_type: 'correct' | 'incorrect' | 'needs_improvement';
  feedback_notes: string;
  corrected_response?: string;
}

interface AIRating {
  rating: number; // 1-5
  notes?: string;
}

// ==================== Customer History ====================

interface CustomerHistory {
  customer: {
    customerID: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  tickets: Ticket[];
  totalTickets: number;
  resolvedTickets: number;
  openTickets: number;
}

// ==================== Knowledge Base ====================

interface KnowledgeBaseResult {
  id: string;
  title: string;
  excerpt: string;
  relevance: number;
  url: string;
}

interface KnowledgeBaseSearchResponse {
  query: string;
  results: KnowledgeBaseResult[];
}

// ==================== Agent Profile ====================

interface AgentProfile {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
  isactive: boolean;
}

interface AgentProfileUpdate {
  firstname?: string;
  lastname?: string;
  specialization?: string;
}

// ==================== API Responses ====================

interface APIError {
  detail: string;
}

interface SuccessResponse {
  success: boolean;
  message: string;
  [key: string]: any;
}
```

---

## React Examples

### Complete Agent API Service

```typescript
// services/agentApi.ts
class AgentAPI {
  private baseUrl = 'http://localhost:8000/api/v1';
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('agent_token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('agent_token');
    }
    return this.token;
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Authentication
  async login(credentials: AgentLoginRequest): Promise<TokenResponse> {
    const response = await fetch(`${this.baseUrl}/auth/agent-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    this.setToken(data.access_token);
    return data;
  }

  logout() {
    this.token = null;
    localStorage.removeItem('agent_token');
  }

  // Tickets
  async getMyTickets(params?: {
    skip?: number;
    limit?: number;
    status_filter?: string;
  }): Promise<Ticket[]> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.set('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.set('limit', params.limit.toString());
    if (params?.status_filter) queryParams.set('status_filter', params.status_filter);

    const response = await fetch(
      `${this.baseUrl}/agent/tickets?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch tickets');
    return response.json();
  }

  async getTicket(ticketId: number): Promise<Ticket> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Ticket not found');
    return response.json();
  }

  async updateTicketStatus(
    ticketId: number,
    update: TicketStatusUpdate
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/status`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(update)
      }
    );

    if (!response.ok) throw new Error('Failed to update ticket');
    return response.json();
  }

  async resolveTicket(
    ticketId: number,
    resolutionNotes: string
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/resolve`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          status: 'Resolved',
          resolution_notes: resolutionNotes
        })
      }
    );

    if (!response.ok) throw new Error('Failed to resolve ticket');
    return response.json();
  }

  async addInternalNote(
    ticketId: number,
    note: string
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/notes`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ note })
      }
    );

    if (!response.ok) throw new Error('Failed to add note');
    return response.json();
  }

  async communicateWithCustomer(
    ticketId: number,
    message: string
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/communicate`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ message })
      }
    );

    if (!response.ok) throw new Error('Failed to send message');
    return response.json();
  }

  // AI Collaboration
  async getAIReferredTickets(params?: {
    skip?: number;
    limit?: number;
  }): Promise<Ticket[]> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.set('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.set('limit', params.limit.toString());

    const response = await fetch(
      `${this.baseUrl}/agent/tickets/ai-referred?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch AI referred tickets');
    return response.json();
  }

  async takeOverFromAI(ticketId: number): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/takeover`,
      {
        method: 'POST',
        headers: this.getHeaders()
      }
    );

    if (!response.ok) throw new Error('Failed to take over ticket');
    return response.json();
  }

  async escalateToManager(
    ticketId: number,
    reason: string
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/escalate`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ escalation_reason: reason })
      }
    );

    if (!response.ok) throw new Error('Failed to escalate ticket');
    return response.json();
  }

  async requestAIAssistance(
    ticketId: number,
    query: string
  ): Promise<AIAssistanceResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/tickets/${ticketId}/ai-assist`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ query })
      }
    );

    if (!response.ok) throw new Error('Failed to get AI assistance');
    return response.json();
  }

  // Customer History
  async getCustomerHistory(customerId: number): Promise<CustomerHistory> {
    const response = await fetch(
      `${this.baseUrl}/agent/customers/${customerId}/history`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch customer history');
    return response.json();
  }

  // Knowledge Base
  async searchKnowledgeBase(query: string): Promise<KnowledgeBaseSearchResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/knowledge-base/search?query=${encodeURIComponent(query)}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Search failed');
    return response.json();
  }

  // AI Feedback
  async provideAIFeedback(
    aiResponseId: number,
    feedback: AIFeedback
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/ai-responses/${aiResponseId}/feedback`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(feedback)
      }
    );

    if (!response.ok) throw new Error('Failed to provide feedback');
    return response.json();
  }

  async rateAIResponse(
    aiResponseId: number,
    rating: AIRating
  ): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/ai-responses/${aiResponseId}/rate`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(rating)
      }
    );

    if (!response.ok) throw new Error('Failed to rate response');
    return response.json();
  }

  // Profile
  async getMyProfile(): Promise<AgentProfile> {
    const response = await fetch(
      `${this.baseUrl}/agent/profile`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  }

  async updateMyProfile(update: AgentProfileUpdate): Promise<SuccessResponse> {
    const response = await fetch(
      `${this.baseUrl}/agent/profile`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(update)
      }
    );

    if (!response.ok) throw new Error('Failed to update profile');
    return response.json();
  }
}

export const agentApi = new AgentAPI();
```

### React Component Examples

#### Agent Login Component

```typescript
// components/AgentLogin.tsx
import React, { useState } from 'react';
import { agentApi } from '../services/agentApi';
import { useNavigate } from 'react-router-dom';

export const AgentLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await agentApi.login({ email, password });
      navigate('/agent/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agent-login">
      <h2>Agent Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <div className="error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};
```

#### Ticket List Component

```typescript
// components/AgentTicketList.tsx
import React, { useEffect, useState } from 'react';
import { agentApi } from '../services/agentApi';
import { Ticket } from '../types';

export const AgentTicketList: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');

  useEffect(() => {
    loadTickets();
  }, [filter]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await agentApi.getMyTickets({
        skip: 0,
        limit: 50,
        status_filter: filter || undefined
      });
      setTickets(data);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading tickets...</div>;

  return (
    <div className="agent-ticket-list">
      <h2>My Tickets</h2>
      
      <div className="filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Tickets</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Escalated">Escalated</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Issue</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(ticket => (
            <tr key={ticket.ticketID}>
              <td>{ticket.ticketID}</td>
              <td>{ticket.issueDescription.substring(0, 50)}...</td>
              <td><span className={`status-${ticket.status.toLowerCase()}`}>
                {ticket.status}
              </span></td>
              <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
              <td>
                <button onClick={() => viewTicket(ticket.ticketID)}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

#### Ticket Details Component

```typescript
// components/AgentTicketDetails.tsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { agentApi } from '../services/agentApi';
import { Ticket, CustomerHistory } from '../types';

export const AgentTicketDetails: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [customerHistory, setCustomerHistory] = useState<CustomerHistory | null>(null);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTicketData();
  }, [ticketId]);

  const loadTicketData = async () => {
    try {
      setLoading(true);
      const ticketData = await agentApi.getTicket(parseInt(ticketId!));
      setTicket(ticketData);

      const history = await agentApi.getCustomerHistory(ticketData.customerID);
      setCustomerHistory(history);
    } catch (err) {
      console.error('Failed to load ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;

    try {
      await agentApi.addInternalNote(parseInt(ticketId!), note);
      setNote('');
      alert('Note added successfully');
    } catch (err) {
      alert('Failed to add note');
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    try {
      await agentApi.communicateWithCustomer(parseInt(ticketId!), message);
      setMessage('');
      alert('Message sent to customer');
    } catch (err) {
      alert('Failed to send message');
    }
  };

  const handleResolve = async () => {
    const resolutionNotes = prompt('Enter resolution notes:');
    if (!resolutionNotes) return;

    try {
      await agentApi.resolveTicket(parseInt(ticketId!), resolutionNotes);
      loadTicketData();
      alert('Ticket resolved successfully');
    } catch (err) {
      alert('Failed to resolve ticket');
    }
  };

  const handleEscalate = async () => {
    const reason = prompt('Enter escalation reason:');
    if (!reason) return;

    try {
      await agentApi.escalateToManager(parseInt(ticketId!), reason);
      loadTicketData();
      alert('Ticket escalated to manager');
    } catch (err) {
      alert('Failed to escalate ticket');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!ticket) return <div>Ticket not found</div>;

  return (
    <div className="agent-ticket-details">
      <div className="ticket-header">
        <h2>Ticket #{ticket.ticketID}</h2>
        <span className={`status-badge ${ticket.status.toLowerCase()}`}>
          {ticket.status}
        </span>
      </div>

      <div className="ticket-info">
        <section>
          <h3>Issue Description</h3>
          <p>{ticket.issueDescription}</p>
        </section>

        <section>
          <h3>Customer Information</h3>
          {customerHistory && (
            <div>
              <p><strong>Name:</strong> {customerHistory.customer.firstName} {customerHistory.customer.lastName}</p>
              <p><strong>Email:</strong> {customerHistory.customer.email}</p>
              <p><strong>Phone:</strong> {customerHistory.customer.phone || 'N/A'}</p>
              <p><strong>Total Tickets:</strong> {customerHistory.totalTickets}</p>
              <p><strong>Resolved:</strong> {customerHistory.resolvedTickets}</p>
            </div>
          )}
        </section>

        <section>
          <h3>Timeline</h3>
          <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleString()}</p>
          {ticket.resolvedAt && (
            <p><strong>Resolved:</strong> {new Date(ticket.resolvedAt).toLocaleString()}</p>
          )}
        </section>
      </div>

      <div className="actions">
        <h3>Actions</h3>
        <div className="action-buttons">
          {ticket.status !== 'Resolved' && (
            <>
              <button onClick={handleResolve} className="btn-resolve">
                Resolve Ticket
              </button>
              <button onClick={handleEscalate} className="btn-escalate">
                Escalate to Manager
              </button>
            </>
          )}
        </div>
      </div>

      <div className="internal-notes">
        <h3>Add Internal Note</h3>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add internal note (visible only to agents)..."
          rows={3}
        />
        <button onClick={handleAddNote}>Add Note</button>
      </div>

      <div className="customer-communication">
        <h3>Send Message to Customer</h3>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message to the customer..."
          rows={4}
        />
        <button onClick={handleSendMessage}>Send Message</button>
      </div>
    </div>
  );
};
```

---

## Error Handling

### Standard Error Response Format

All endpoints return consistent error responses:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### HTTP Status Codes

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side error |

### Error Handling Pattern

```typescript
async function handleAPICall<T>(
  apiCall: () => Promise<T>
): Promise<T> {
  try {
    return await apiCall();
  } catch (error: any) {
    if (error.status === 401) {
      // Redirect to login
      agentApi.logout();
      window.location.href = '/agent/login';
    } else if (error.status === 403) {
      throw new Error('You do not have permission to perform this action');
    } else if (error.status === 404) {
      throw new Error('The requested resource was not found');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
}

// Usage
try {
  const tickets = await handleAPICall(() => agentApi.getMyTickets());
  // Use tickets
} catch (error) {
  // Display error to user
  console.error(error.message);
}
```

---

## Testing Guide

### PowerShell Testing Script

```powershell
# Agent API Testing Script

$baseUrl = "http://localhost:8000/api/v1"

# 1. Agent Login
Write-Host "=== Testing Agent Login ===" -ForegroundColor Cyan

$loginBody = @{
    email = "agent@company.com"
    password = "agentpass123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/agent-login" -Method Post -Body $loginBody -ContentType "application/json"
$agentToken = $loginResponse.access_token

Write-Host "✅ Login successful. Token: $($agentToken.Substring(0, 20))..." -ForegroundColor Green

# 2. Get My Tickets
Write-Host "`n=== Testing Get My Tickets ===" -ForegroundColor Cyan

$headers = @{
    Authorization = "Bearer $agentToken"
}

$tickets = Invoke-RestMethod -Uri "$baseUrl/agent/tickets" -Headers $headers
Write-Host "✅ Retrieved $($tickets.Count) tickets" -ForegroundColor Green

if ($tickets.Count -gt 0) {
    $firstTicket = $tickets[0]
    Write-Host "First ticket ID: $($firstTicket.ticketID)" -ForegroundColor Yellow
    
    # 3. Get Ticket Details
    Write-Host "`n=== Testing Get Ticket Details ===" -ForegroundColor Cyan
    $ticketDetails = Invoke-RestMethod -Uri "$baseUrl/agent/tickets/$($firstTicket.ticketID)" -Headers $headers
    Write-Host "✅ Ticket details retrieved" -ForegroundColor Green
    Write-Host "Issue: $($ticketDetails.issueDescription)" -ForegroundColor Yellow
    
    # 4. Add Internal Note
    Write-Host "`n=== Testing Add Internal Note ===" -ForegroundColor Cyan
    $noteBody = @{
        note = "Test internal note added via PowerShell at $(Get-Date)"
    } | ConvertTo-Json
    
    $noteResult = Invoke-RestMethod -Uri "$baseUrl/agent/tickets/$($firstTicket.ticketID)/notes" -Method Post -Headers $headers -Body $noteBody -ContentType "application/json"
    Write-Host "✅ $($noteResult.message)" -ForegroundColor Green
    
    # 5. Update Ticket Status
    Write-Host "`n=== Testing Update Ticket Status ===" -ForegroundColor Cyan
    $statusBody = @{
        status = "In Progress"
        resolution_notes = "Working on this ticket"
    } | ConvertTo-Json
    
    $statusResult = Invoke-RestMethod -Uri "$baseUrl/agent/tickets/$($firstTicket.ticketID)/status" -Method Put -Headers $headers -Body $statusBody -ContentType "application/json"
    Write-Host "✅ $($statusResult.message)" -ForegroundColor Green
}

# 6. Get Agent Profile
Write-Host "`n=== Testing Get Agent Profile ===" -ForegroundColor Cyan
$profile = Invoke-RestMethod -Uri "$baseUrl/agent/profile" -Headers $headers
Write-Host "✅ Profile retrieved" -ForegroundColor Green
Write-Host "Agent: $($profile.firstname) $($profile.lastname)" -ForegroundColor Yellow
Write-Host "Email: $($profile.email)" -ForegroundColor Yellow
Write-Host "Specialization: $($profile.specialization)" -ForegroundColor Yellow

# 7. Search Knowledge Base
Write-Host "`n=== Testing Knowledge Base Search ===" -ForegroundColor Cyan
$kbResults = Invoke-RestMethod -Uri "$baseUrl/agent/knowledge-base/search?query=password" -Headers $headers
Write-Host "✅ Search completed: $($kbResults.results.Count) results" -ForegroundColor Green

Write-Host "`n=== All Tests Completed ===" -ForegroundColor Green
```

### Postman Collection

Save this as `Agent_API_Postman_Collection.json`:

```json
{
  "info": {
    "name": "Agent API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:8000/api/v1"
    },
    {
      "key": "agent_token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Agent Login",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "if (pm.response.code === 200) {",
                  "    var jsonData = pm.response.json();",
                  "    pm.collectionVariables.set('agent_token', jsonData.access_token);",
                  "}"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"agent@company.com\",\n  \"password\": \"agentpass123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/auth/agent-login",
              "host": ["{{base_url}}"],
              "path": ["auth", "agent-login"]
            }
          }
        }
      ]
    },
    {
      "name": "Tickets",
      "item": [
        {
          "name": "Get My Tickets",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/tickets",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets"]
            }
          }
        },
        {
          "name": "Get Ticket Details",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/tickets/1",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1"]
            }
          }
        },
        {
          "name": "Update Ticket Status",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"status\": \"In Progress\",\n  \"resolution_notes\": \"Working on the issue\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/status",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "status"]
            }
          }
        },
        {
          "name": "Resolve Ticket",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"status\": \"Resolved\",\n  \"resolution_notes\": \"Issue resolved. Password reset link sent.\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/resolve",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "resolve"]
            }
          }
        },
        {
          "name": "Add Internal Note",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"note\": \"Customer called back. Verified identity.\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/notes",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "notes"]
            }
          }
        },
        {
          "name": "Communicate with Customer",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"message\": \"Hello! I've reset your password. Please check your email.\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/communicate",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "communicate"]
            }
          }
        }
      ]
    },
    {
      "name": "AI Collaboration",
      "item": [
        {
          "name": "Get AI-Referred Tickets",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/tickets/ai-referred",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "ai-referred"]
            }
          }
        },
        {
          "name": "Take Over from AI",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/takeover",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "takeover"]
            }
          }
        },
        {
          "name": "Escalate to Manager",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"escalation_reason\": \"Customer requesting refund beyond policy\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/escalate",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "escalate"]
            }
          }
        },
        {
          "name": "Request AI Assistance",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"query\": \"What are the steps to process a refund?\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/tickets/1/ai-assist",
              "host": ["{{base_url}}"],
              "path": ["agent", "tickets", "1", "ai-assist"]
            }
          }
        }
      ]
    },
    {
      "name": "Customer History",
      "item": [
        {
          "name": "Get Customer History",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/customers/1/history",
              "host": ["{{base_url}}"],
              "path": ["agent", "customers", "1", "history"]
            }
          }
        }
      ]
    },
    {
      "name": "Knowledge Base",
      "item": [
        {
          "name": "Search Knowledge Base",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/knowledge-base/search?query=password reset",
              "host": ["{{base_url}}"],
              "path": ["agent", "knowledge-base", "search"],
              "query": [
                {
                  "key": "query",
                  "value": "password reset"
                }
              ]
            }
          }
        }
      ]
    },
    {
      "name": "Profile",
      "item": [
        {
          "name": "Get My Profile",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/agent/profile",
              "host": ["{{base_url}}"],
              "path": ["agent", "profile"]
            }
          }
        },
        {
          "name": "Update My Profile",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{agent_token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"firstname\": \"Jane\",\n  \"lastname\": \"Smith\",\n  \"specialization\": \"Senior Technical Support\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{base_url}}/agent/profile",
              "host": ["{{base_url}}"],
              "path": ["agent", "profile"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## Quick Reference

### Common Workflows

#### 1. Agent Login & View Tickets

```typescript
// Login
const { access_token } = await agentApi.login({
  email: 'agent@company.com',
  password: 'password123'
});

// Get tickets
const tickets = await agentApi.getMyTickets({ limit: 20 });
```

#### 2. Handle a Ticket

```typescript
// Get ticket details
const ticket = await agentApi.getTicket(ticketId);

// Get customer history
const history = await agentApi.getCustomerHistory(ticket.customerID);

// Add internal note
await agentApi.addInternalNote(ticketId, 'Verified customer identity');

// Send message to customer
await agentApi.communicateWithCustomer(
  ticketId,
  'Hello! I'm working on your issue...'
);

// Resolve ticket
await agentApi.resolveTicket(ticketId, 'Issue resolved. Password reset.');
```

#### 3. AI Collaboration

```typescript
// Get AI-referred tickets
const aiTickets = await agentApi.getAIReferredTickets();

// Take over from AI
await agentApi.takeOverFromAI(ticketId);

// Request AI assistance
const aiResponse = await agentApi.requestAIAssistance(
  ticketId,
  'How do I process a refund?'
);

// Rate AI response
await agentApi.rateAIResponse(aiResponseId, {
  rating: 4,
  notes: 'Good response, helpful'
});
```

---

## Summary

### Endpoint Categories

| Category | Endpoints | Purpose |
|----------|-----------|---------|
| **Authentication** | 1 | Agent login |
| **Core Tickets** | 6 | Manage, resolve, communicate |
| **AI Collaboration** | 4 | AI-referred tickets, takeover, escalation, assistance |
| **Information** | 2 | Customer history, knowledge base |
| **Feedback** | 3 | AI feedback, corrections, ratings |
| **Profile** | 2 | Get/update agent profile |

### Total Endpoints: 18

### Authentication Required: All endpoints (except login)

### Response Format: JSON with camelCase

### Pagination Support: Yes (skip/limit parameters)

---

**For Technical Support:**  
Contact: dev-team@company.com  
Slack: #agent-api-support  
Documentation Updates: GitHub Wiki

**Last Updated:** October 19, 2025  
**API Version:** 1.0  
**Backend Framework:** FastAPI + PostgreSQL
