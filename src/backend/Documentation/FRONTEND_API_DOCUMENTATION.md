# Manager API - Frontend Developer Documentation

**Version:** 1.0  
**Base URL:** `http://localhost:8000/api/v1`  
**Last Updated:** October 19, 2025

---

## Table of Contents

1. [Authentication](#authentication)
2. [Agent Management](#agent-management)
3. [Ticket Oversight](#ticket-oversight)
4. [System Configuration](#system-configuration)
5. [Performance & Reporting](#performance--reporting)
6. [Error Handling](#error-handling)
7. [TypeScript Types](#typescript-types)
8. [React Examples](#react-examples)

---

## Authentication

### Manager Registration

Create a new manager account.

**Endpoint:** `POST /auth/agent-register`

**Request Body:**
```json
{
  "firstname": "John",
  "lastname": "Manager",
  "email": "john.manager@company.com",
  "password": "SecurePassword123!",
  "specialization": "manager",
  "isactive": true
}
```

**Response (201 Created):**
```json
{
  "supportagentid": 1,
  "firstname": "John",
  "lastname": "Manager",
  "email": "john.manager@company.com",
  "specialization": "manager",
  "isactive": true
}
```

**Important:** The `specialization` field must contain "manager" or "admin" (case-insensitive) to grant manager privileges.

---

### Manager Login

Authenticate and receive JWT token.

**Endpoint:** `POST /auth/manager-login`

**Request Body:**
```json
{
  "email": "john.manager@company.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Usage:**  
Include the token in all subsequent requests:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Agent Management

All agent management endpoints require manager authentication.

### 1. Create Agent

Create a new support agent.

**Endpoint:** `POST /manager/agents`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstname": "Jane",
  "lastname": "Smith",
  "email": "jane.smith@company.com",
  "password": "AgentPassword123!",
  "specialization": "Technical Support",
  "isactive": true
}
```

**Response (201 Created):**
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

**Error Responses:**
- `400 Bad Request` - Invalid data or email already exists
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions (not a manager)

---

### 2. Get All Agents

Retrieve list of all support agents with pagination.

**Endpoint:** `GET /manager/agents`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 100 | Maximum records to return (max: 500) |
| `active_only` | boolean | false | Filter only active agents |

**Example Request:**
```
GET /manager/agents?skip=0&limit=20&active_only=true
```

**Response (200 OK):**
```json
[
  {
    "supportagentid": 1,
    "firstname": "John",
    "lastname": "Manager",
    "email": "john.manager@company.com",
    "specialization": "manager",
    "isactive": true
  },
  {
    "supportagentid": 2,
    "firstname": "Jane",
    "lastname": "Smith",
    "email": "jane.smith@company.com",
    "specialization": "Technical Support",
    "isactive": true
  }
]
```

---

### 3. Get Agent by ID

Retrieve a specific agent's details.

**Endpoint:** `GET /manager/agents/{agent_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Example Request:**
```
GET /manager/agents/2
```

**Response (200 OK):**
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

**Error Responses:**
- `404 Not Found` - Agent does not exist

---

### 4. Update Agent

Update an existing agent's information.

**Endpoint:** `PUT /manager/agents/{agent_id}`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (all fields optional):**
```json
{
  "firstname": "Jane",
  "lastname": "Doe",
  "email": "jane.doe@company.com",
  "password": "NewPassword123!",
  "specialization": "Senior Technical Support",
  "isactive": true
}
```

**Response (200 OK):**
```json
{
  "supportagentid": 2,
  "firstname": "Jane",
  "lastname": "Doe",
  "email": "jane.doe@company.com",
  "specialization": "Senior Technical Support",
  "isactive": true
}
```

**Note:** Only include fields you want to update. Omitted fields remain unchanged.

---

### 5. Delete Agent

Deactivate a support agent.

**Endpoint:** `DELETE /manager/agents/{agent_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Example Request:**
```
DELETE /manager/agents/2
```

**Response (204 No Content):**
```
(Empty response body)
```

**Error Responses:**
- `404 Not Found` - Agent does not exist

---

## Ticket Oversight

### 1. Get All Tickets

Access and review all support tickets in the system.

**Endpoint:** `GET /manager/tickets`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 100 | Maximum records to return (max: 500) |
| `status_filter` | string | null | Filter by status (e.g., "Open", "In Progress", "Resolved") |

**Example Request:**
```
GET /manager/tickets?skip=0&limit=50&status_filter=Open
```

**Response (200 OK):**
```json
[
  {
    "ticketID": 101,
    "customerID": 5,
    "supportAgentID": 2,
    "issueDescription": "Unable to login to account",
    "status": "Open",
    "createdAt": "2025-10-19T10:30:00Z",
    "resolvedAt": null
  },
  {
    "ticketID": 102,
    "customerID": 7,
    "supportAgentID": 3,
    "issueDescription": "Payment processing error",
    "status": "In Progress",
    "createdAt": "2025-10-19T11:15:00Z",
    "resolvedAt": null
  }
]
```

---

### 2. Get Escalated Tickets

Retrieve tickets that require manager attention.

**Endpoint:** `GET /manager/tickets/escalated`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 50 | Maximum records to return (max: 200) |

**Example Request:**
```
GET /manager/tickets/escalated?skip=0&limit=20
```

**Response (200 OK):**
```json
[
  {
    "ticketID": 105,
    "customerID": 12,
    "supportAgentID": 2,
    "issueDescription": "Critical system outage - multiple users affected",
    "status": "Escalated",
    "createdAt": "2025-10-19T09:00:00Z",
    "resolvedAt": null
  }
]
```

---

### 3. Assign Ticket to Agent

Assign or reassign a ticket to a specific support agent.

**Endpoint:** `POST /manager/tickets/{ticket_id}/assign/{agent_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Example Request:**
```
POST /manager/tickets/105/assign/3
```

**Response (200 OK):**
```json
{
  "ticketID": 105,
  "supportAgentID": 3,
  "status": "In Progress",
  "message": "Ticket 105 assigned to agent 3"
}
```

**Error Responses:**
- `404 Not Found` - Ticket or agent does not exist

---

### 4. Review AI Responses

Access AI response logs for quality assurance.

**Endpoint:** `GET /manager/ai-responses`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `ticket_id` | integer | null | Filter by specific ticket |
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 50 | Maximum records to return (max: 200) |

**Example Request:**
```
GET /manager/ai-responses?ticket_id=101&skip=0&limit=10
```

**Response (200 OK):**
```json
[
  {
    "aiResponseID": 1,
    "ticketID": 101,
    "generatedText": "Thank you for contacting support. I can help you with your login issue...",
    "confidenceScore": 0.92,
    "timestamp": "2025-10-19T10:35:00Z"
  }
]
```

---

## System Configuration

### 1. Configure Tool

Configure external tools used by AI agents.

**Endpoint:** `POST /manager/tools/configure`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "tool_name": "knowledge_base_search",
  "config": {
    "endpoint": "https://api.example.com/kb",
    "api_key": "kb_api_key_here",
    "max_results": 5
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "tool_name": "knowledge_base_search",
  "message": "Tool configured successfully"
}
```

---

### 2. Enable Tool

Enable a specific tool for agent use.

**Endpoint:** `POST /manager/tools/enable`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "tool_name": "knowledge_base_search"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "tool_name": "knowledge_base_search",
  "enabled": true
}
```

---

### 3. Disable Tool

Disable a specific tool.

**Endpoint:** `POST /manager/tools/disable`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "tool_name": "knowledge_base_search"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "tool_name": "knowledge_base_search",
  "enabled": false
}
```

---

## Performance & Reporting

### 1. Get Performance Metrics

Generate comprehensive system-wide performance metrics and KPIs.

**Endpoint:** `GET /manager/metrics`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `start_date` | ISO 8601 datetime | null | Start of reporting period |
| `end_date` | ISO 8601 datetime | null | End of reporting period |

**Example Request:**
```
GET /manager/metrics?start_date=2025-10-01T00:00:00Z&end_date=2025-10-19T23:59:59Z
```

**Response (200 OK):**
```json
{
  "period": {
    "start": "2025-10-01T00:00:00Z",
    "end": "2025-10-19T23:59:59Z"
  },
  "total_tickets": 234,
  "tickets_by_status": {
    "Open": 45,
    "In Progress": 32,
    "Resolved": 150,
    "Escalated": 7
  },
  "average_resolution_time_hours": 4.5,
  "agent_count": 12,
  "active_agents": 10,
  "ai_response_accuracy": 0.89,
  "customer_satisfaction_score": 4.3
}
```

---

### 2. Get Agent Performance

Retrieve performance metrics for a specific agent.

**Endpoint:** `GET /manager/metrics/agent/{agent_id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `start_date` | ISO 8601 datetime | null | Start of reporting period |
| `end_date` | ISO 8601 datetime | null | End of reporting period |

**Example Request:**
```
GET /manager/metrics/agent/2?start_date=2025-10-01T00:00:00Z&end_date=2025-10-19T23:59:59Z
```

**Response (200 OK):**
```json
{
  "agent": {
    "supportagentid": 2,
    "firstname": "Jane",
    "lastname": "Smith",
    "email": "jane.smith@company.com",
    "specialization": "Technical Support"
  },
  "period": {
    "start": "2025-10-01T00:00:00Z",
    "end": "2025-10-19T23:59:59Z"
  },
  "tickets_handled": 45,
  "tickets_resolved": 42,
  "average_resolution_time_hours": 3.8,
  "customer_satisfaction": 4.5,
  "response_time_minutes": 12
}
```

**Error Responses:**
- `404 Not Found` - Agent does not exist

---

## Error Handling

### Standard Error Response Format

All errors follow this structure:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### HTTP Status Codes

| Code | Meaning | Common Causes |
|------|---------|---------------|
| `200` | OK | Request successful |
| `201` | Created | Resource created successfully |
| `204` | No Content | Deletion successful |
| `400` | Bad Request | Invalid input data, validation errors |
| `401` | Unauthorized | Missing or invalid authentication token |
| `403` | Forbidden | Insufficient permissions (not a manager) |
| `404` | Not Found | Resource does not exist |
| `500` | Internal Server Error | Server-side error |

### Example Error Responses

**401 Unauthorized:**
```json
{
  "detail": "Could not validate credentials"
}
```

**403 Forbidden:**
```json
{
  "detail": "Insufficient permissions - Manager access required"
}
```

**404 Not Found:**
```json
{
  "detail": "Agent with ID 999 not found"
}
```

**400 Bad Request:**
```json
{
  "detail": "Email already registered"
}
```

---

## TypeScript Types

### Authentication Types

```typescript
// Login Request
interface LoginRequest {
  email: string;
  password: string;
}

// Login Response
interface LoginResponse {
  access_token: string;
  token_type: string;
}
```

### Agent Types

```typescript
// Agent Create
interface AgentCreate {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  specialization?: string;
  isactive: boolean;
}

// Agent Update (all fields optional)
interface AgentUpdate {
  firstname?: string;
  lastname?: string;
  email?: string;
  password?: string;
  specialization?: string;
  isactive?: boolean;
}

// Agent Read
interface AgentRead {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
  isactive: boolean;
}
```

### Ticket Types

```typescript
// Ticket
interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID: number | null;
  issueDescription: string;
  status: string;
  createdAt: string;  // ISO 8601 datetime
  resolvedAt: string | null;  // ISO 8601 datetime
}

// Ticket Assignment Response
interface TicketAssignmentResponse {
  ticketID: number;
  supportAgentID: number;
  status: string;
  message: string;
}
```

### AI Response Types

```typescript
// AI Response
interface AIResponse {
  aiResponseID: number;
  ticketID: number;
  generatedText: string;
  confidenceScore: number;
  timestamp: string;  // ISO 8601 datetime
}
```

### Tool Configuration Types

```typescript
// Tool Configuration
interface ToolConfiguration {
  tool_name: string;
  config: Record<string, any>;
}

// Tool Toggle
interface ToolToggle {
  tool_name: string;
}

// Tool Response
interface ToolResponse {
  success: boolean;
  tool_name: string;
  enabled?: boolean;
  message?: string;
}
```

### Metrics Types

```typescript
// Performance Metrics
interface PerformanceMetrics {
  period: {
    start: string;
    end: string;
  };
  total_tickets: number;
  tickets_by_status: Record<string, number>;
  average_resolution_time_hours: number;
  agent_count: number;
  active_agents: number;
  ai_response_accuracy: number;
  customer_satisfaction_score: number;
}

// Agent Performance
interface AgentPerformance {
  agent: {
    supportagentid: number;
    firstname: string;
    lastname: string;
    email: string;
    specialization: string;
  };
  period: {
    start: string;
    end: string;
  };
  tickets_handled: number;
  tickets_resolved: number;
  average_resolution_time_hours: number;
  customer_satisfaction: number;
  response_time_minutes: number;
}
```

---

## React Examples

### 1. Authentication Hook

```typescript
// hooks/useManagerAuth.ts
import { useState } from 'react';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
}

export const useManagerAuth = () => {
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem('manager_token'),
    isAuthenticated: !!localStorage.getItem('manager_token')
  });

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/manager-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      localStorage.setItem('manager_token', data.access_token);
      setAuth({ token: data.access_token, isAuthenticated: true });
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('manager_token');
    setAuth({ token: null, isAuthenticated: false });
  };

  return { auth, login, logout };
};
```

### 2. API Service

```typescript
// services/managerApi.ts
const BASE_URL = 'http://localhost:8000/api/v1';

class ManagerAPI {
  private getHeaders() {
    const token = localStorage.getItem('manager_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Agent Management
  async getAllAgents(skip = 0, limit = 100, activeOnly = false) {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
      active_only: activeOnly.toString()
    });

    const response = await fetch(`${BASE_URL}/manager/agents?${params}`, {
      headers: this.getHeaders()
    });

    if (!response.ok) throw new Error('Failed to fetch agents');
    return response.json();
  }

  async createAgent(agentData: AgentCreate) {
    const response = await fetch(`${BASE_URL}/manager/agents`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(agentData)
    });

    if (!response.ok) throw new Error('Failed to create agent');
    return response.json();
  }

  async updateAgent(agentId: number, agentData: AgentUpdate) {
    const response = await fetch(`${BASE_URL}/manager/agents/${agentId}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(agentData)
    });

    if (!response.ok) throw new Error('Failed to update agent');
    return response.json();
  }

  async deleteAgent(agentId: number) {
    const response = await fetch(`${BASE_URL}/manager/agents/${agentId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) throw new Error('Failed to delete agent');
    return true;
  }

  // Ticket Management
  async getAllTickets(skip = 0, limit = 100, statusFilter?: string) {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString()
    });
    if (statusFilter) params.append('status_filter', statusFilter);

    const response = await fetch(`${BASE_URL}/manager/tickets?${params}`, {
      headers: this.getHeaders()
    });

    if (!response.ok) throw new Error('Failed to fetch tickets');
    return response.json();
  }

  async assignTicket(ticketId: number, agentId: number) {
    const response = await fetch(
      `${BASE_URL}/manager/tickets/${ticketId}/assign/${agentId}`,
      {
        method: 'POST',
        headers: this.getHeaders()
      }
    );

    if (!response.ok) throw new Error('Failed to assign ticket');
    return response.json();
  }

  // Metrics
  async getPerformanceMetrics(startDate?: Date, endDate?: Date) {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate.toISOString());
    if (endDate) params.append('end_date', endDate.toISOString());

    const response = await fetch(
      `${BASE_URL}/manager/metrics?${params}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch metrics');
    return response.json();
  }

  async getAgentPerformance(agentId: number, startDate?: Date, endDate?: Date) {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate.toISOString());
    if (endDate) params.append('end_date', endDate.toISOString());

    const response = await fetch(
      `${BASE_URL}/manager/metrics/agent/${agentId}?${params}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch agent performance');
    return response.json();
  }
}

export const managerApi = new ManagerAPI();
```

### 3. Agent List Component

```typescript
// components/AgentList.tsx
import React, { useEffect, useState } from 'react';
import { managerApi } from '../services/managerApi';

interface Agent {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
  isactive: boolean;
}

export const AgentList: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const data = await managerApi.getAllAgents(0, 100, true);
      setAgents(data);
      setError(null);
    } catch (err) {
      setError('Failed to load agents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (agentId: number) => {
    if (!confirm('Are you sure you want to delete this agent?')) return;

    try {
      await managerApi.deleteAgent(agentId);
      await loadAgents(); // Reload list
    } catch (err) {
      alert('Failed to delete agent');
      console.error(err);
    }
  };

  if (loading) return <div>Loading agents...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="agent-list">
      <h2>Support Agents</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Specialization</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {agents.map(agent => (
            <tr key={agent.supportagentid}>
              <td>{agent.supportagentid}</td>
              <td>{agent.firstname} {agent.lastname}</td>
              <td>{agent.email}</td>
              <td>{agent.specialization || 'N/A'}</td>
              <td>{agent.isactive ? 'Active' : 'Inactive'}</td>
              <td>
                <button onClick={() => handleDelete(agent.supportagentid)}>
                  Delete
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

### 4. Performance Dashboard Component

```typescript
// components/PerformanceDashboard.tsx
import React, { useEffect, useState } from 'react';
import { managerApi } from '../services/managerApi';

interface Metrics {
  total_tickets: number;
  tickets_by_status: Record<string, number>;
  average_resolution_time_hours: number;
  agent_count: number;
  active_agents: number;
  ai_response_accuracy: number;
  customer_satisfaction_score: number;
}

export const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const data = await managerApi.getPerformanceMetrics();
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading metrics...</div>;
  if (!metrics) return <div>No data available</div>;

  return (
    <div className="dashboard">
      <h2>Performance Dashboard</h2>
      
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Tickets</h3>
          <p className="metric-value">{metrics.total_tickets}</p>
        </div>

        <div className="metric-card">
          <h3>Active Agents</h3>
          <p className="metric-value">
            {metrics.active_agents} / {metrics.agent_count}
          </p>
        </div>

        <div className="metric-card">
          <h3>Avg Resolution Time</h3>
          <p className="metric-value">
            {metrics.average_resolution_time_hours.toFixed(1)} hours
          </p>
        </div>

        <div className="metric-card">
          <h3>Customer Satisfaction</h3>
          <p className="metric-value">
            {metrics.customer_satisfaction_score.toFixed(1)} / 5.0
          </p>
        </div>

        <div className="metric-card">
          <h3>AI Accuracy</h3>
          <p className="metric-value">
            {(metrics.ai_response_accuracy * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      <div className="ticket-status">
        <h3>Tickets by Status</h3>
        <ul>
          {Object.entries(metrics.tickets_by_status).map(([status, count]) => (
            <li key={status}>
              <strong>{status}:</strong> {count}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
```

### 5. Protected Route Component

```typescript
// components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useManagerAuth } from '../hooks/useManagerAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { auth } = useManagerAuth();

  if (!auth.isAuthenticated) {
    return <Navigate to="/manager/login" replace />;
  }

  return <>{children}</>;
};
```

### 6. Login Component

```typescript
// components/LoginPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useManagerAuth } from '../hooks/useManagerAuth';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useManagerAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/manager/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={handleSubmit}>
        <h2>Manager Login</h2>
        
        {error && <div className="error">{error}</div>}
        
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};
```

---

## Best Practices

### 1. Token Management

- Store JWT tokens in `localStorage` or secure `httpOnly` cookies
- Include token in `Authorization` header for all protected endpoints
- Implement token refresh mechanism if tokens expire
- Clear tokens on logout

### 2. Error Handling

```typescript
const handleApiCall = async () => {
  try {
    const data = await managerApi.getAllAgents();
    // Handle success
  } catch (error) {
    if (error.status === 401) {
      // Redirect to login
      navigate('/manager/login');
    } else if (error.status === 403) {
      // Show permission error
      alert('Insufficient permissions');
    } else {
      // Show generic error
      console.error(error);
    }
  }
};
```

### 3. Pagination

Always implement pagination for large datasets:

```typescript
const [page, setPage] = useState(0);
const limit = 20;

const loadAgents = async () => {
  const data = await managerApi.getAllAgents(page * limit, limit);
  setAgents(data);
};
```

### 4. Loading States

Show loading indicators during API calls:

```typescript
const [loading, setLoading] = useState(false);

const handleAction = async () => {
  setLoading(true);
  try {
    await managerApi.someAction();
  } finally {
    setLoading(false);
  }
};
```

### 5. Date Handling

Always use ISO 8601 format for dates:

```typescript
const startDate = new Date('2025-10-01');
const endDate = new Date('2025-10-19');

const metrics = await managerApi.getPerformanceMetrics(
  startDate,
  endDate
);
```

---

## Testing with Postman

### Collection Setup

1. **Create Environment Variables:**
   - `base_url`: `http://localhost:8000/api/v1`
   - `manager_token`: (set after login)

2. **Login Request:**
   ```
   POST {{base_url}}/auth/manager-login
   Body: { "email": "...", "password": "..." }
   ```
   
   **Tests Script:**
   ```javascript
   pm.environment.set("manager_token", pm.response.json().access_token);
   ```

3. **Authorized Requests:**
   - Add to Headers: `Authorization: Bearer {{manager_token}}`

---

## Rate Limiting

Currently, there are no rate limits implemented. However, best practices:

- Don't make excessive concurrent requests
- Implement debouncing for search/filter operations
- Use pagination instead of loading all records

---

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (Create React App default)

If you need additional origins, contact the backend team.

---

## Support & Questions

For API issues or questions:
- Check server logs at: `d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend`
- Review API documentation at: `http://localhost:8000/docs`
- Contact backend team for clarifications

---

**Document Version:** 1.0  
**Last Updated:** October 19, 2025  
**API Version:** v1  
**Backend Team:** AI Customer Service Project
