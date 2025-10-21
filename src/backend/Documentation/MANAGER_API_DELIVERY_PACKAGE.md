# 📚 Manager API Documentation - Delivery Package

## Overview

This package contains complete API documentation for the Manager Service endpoints, designed for frontend developers to integrate the Manager Dashboard features.

---

## 📁 Documentation Files

### 1. **FRONTEND_API_DOCUMENTATION.md** (Main Documentation)
**Purpose:** Comprehensive reference guide for all manager endpoints

**Contents:**
- ✅ Complete endpoint documentation with request/response examples
- ✅ Authentication flow (registration & login)
- ✅ Agent Management (CRUD operations)
- ✅ Ticket Oversight (view, assign, escalate)
- ✅ System Configuration (tool management)
- ✅ Performance & Reporting (metrics, KPIs)
- ✅ Error handling guidelines
- ✅ TypeScript type definitions
- ✅ React component examples
- ✅ Best practices and patterns

**Target Audience:** Frontend developers building the manager dashboard

---

### 2. **API_QUICK_REFERENCE.md** (Quick Reference)
**Purpose:** Fast lookup guide for common operations

**Contents:**
- ✅ Quick endpoint reference
- ✅ Example requests/responses
- ✅ JavaScript/TypeScript code snippets
- ✅ Common patterns (pagination, error handling)
- ✅ Testing tips

**Target Audience:** Developers needing quick reference during development

---

### 3. **Manager_API_Postman_Collection.json** (Postman Collection)
**Purpose:** Ready-to-import Postman collection for API testing

**Contents:**
- ✅ All manager endpoints pre-configured
- ✅ Authentication requests with token auto-capture
- ✅ Example request bodies
- ✅ Environment variables setup

**How to Use:**
1. Open Postman
2. Import → Upload Files → Select this JSON file
3. Set environment variables:
   - `base_url`: `http://localhost:8000/api/v1`
   - `manager_token`: (auto-set after login)
4. Run "Manager Login" request first
5. Test other endpoints

---

## 🚀 Quick Start Guide

### Step 1: Backend Setup
Ensure the backend server is running:
```bash
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
uvicorn app.main:app --reload
```

Verify server is running: http://localhost:8000/docs

---

### Step 2: Create Manager Account
**Option A: Using Postman**
1. Import the Postman collection
2. Run "Register Manager" request
3. Run "Manager Login" request (token auto-saved)

**Option B: Using cURL/PowerShell**
```powershell
# Register
$body = @{
    firstname = "John"
    lastname = "Manager"
    email = "john@company.com"
    password = "secure123"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' `
    -Method Post -Body $body -ContentType 'application/json'

# Login
$loginBody = @{
    email = "john@company.com"
    password = "secure123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' `
    -Method Post -Body $loginBody -ContentType 'application/json'

$token = $response.access_token
```

---

### Step 3: Frontend Integration

**Install Dependencies:**
```bash
npm install axios
# or
npm install fetch
```

**Create API Service:**
```typescript
// services/managerApi.ts
const BASE_URL = 'http://localhost:8000/api/v1';

export class ManagerAPI {
  private getHeaders() {
    const token = localStorage.getItem('manager_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  async login(email: string, password: string) {
    const response = await fetch(`${BASE_URL}/auth/manager-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    localStorage.setItem('manager_token', data.access_token);
    return data;
  }

  async getAllAgents() {
    const response = await fetch(`${BASE_URL}/manager/agents`, {
      headers: this.getHeaders()
    });
    return response.json();
  }

  // Add more methods as needed...
}

export const managerApi = new ManagerAPI();
```

**Use in React Component:**
```typescript
import { useEffect, useState } from 'react';
import { managerApi } from './services/managerApi';

function AgentList() {
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    const loadAgents = async () => {
      const data = await managerApi.getAllAgents();
      setAgents(data);
    };
    loadAgents();
  }, []);

  return (
    <div>
      <h2>Support Agents</h2>
      {agents.map(agent => (
        <div key={agent.supportagentid}>
          {agent.firstname} {agent.lastname} - {agent.email}
        </div>
      ))}
    </div>
  );
}
```

---

## 🔑 Key Endpoints Summary

### Authentication
- `POST /auth/agent-register` - Register manager account
- `POST /auth/manager-login` - Login and get JWT token

### Agent Management (Requires Manager Token)
- `GET /manager/agents` - List all agents
- `POST /manager/agents` - Create new agent
- `GET /manager/agents/{id}` - Get agent details
- `PUT /manager/agents/{id}` - Update agent
- `DELETE /manager/agents/{id}` - Delete agent

### Ticket Oversight
- `GET /manager/tickets` - View all tickets
- `GET /manager/tickets/escalated` - View escalated tickets
- `POST /manager/tickets/{id}/assign/{agent_id}` - Assign ticket
- `GET /manager/ai-responses` - Review AI responses

### Metrics & Reporting
- `GET /manager/metrics` - System performance metrics
- `GET /manager/metrics/agent/{id}` - Agent performance

---

## 🎯 Required Features for Frontend

### Manager Dashboard Should Include:

1. **Authentication Pages**
   - [ ] Manager login page
   - [ ] Token storage and management
   - [ ] Logout functionality
   - [ ] Protected routes

2. **Agent Management**
   - [ ] Agent list view (with pagination)
   - [ ] Create agent form
   - [ ] Edit agent form
   - [ ] Delete agent confirmation
   - [ ] Filter by active/inactive

3. **Ticket Oversight**
   - [ ] All tickets view
   - [ ] Escalated tickets view
   - [ ] Ticket assignment interface
   - [ ] Filter by status
   - [ ] Search functionality

4. **Performance Dashboard**
   - [ ] System metrics display
   - [ ] Agent performance cards
   - [ ] Date range selector
   - [ ] Charts/graphs (optional)

5. **System Configuration** (Optional)
   - [ ] Tool configuration interface
   - [ ] Enable/disable tools

---

## 🔒 Security Considerations

1. **Token Management**
   - Store JWT tokens securely (localStorage or httpOnly cookies)
   - Clear tokens on logout
   - Implement token refresh if needed
   - Handle 401 errors by redirecting to login

2. **Authorization**
   - All manager endpoints require valid JWT token
   - Token must have `role: "manager"`
   - Include `Authorization: Bearer {token}` header in all requests

3. **Input Validation**
   - Validate email format on frontend
   - Enforce password requirements
   - Sanitize user inputs

4. **Error Handling**
   - Handle network errors gracefully
   - Display user-friendly error messages
   - Log errors for debugging

---

## 📊 API Response Examples

### Successful Agent Creation
```json
{
  "supportagentid": 2,
  "firstname": "Jane",
  "lastname": "Smith",
  "email": "jane@company.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

### Performance Metrics
```json
{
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

### Error Response
```json
{
  "detail": "Agent with ID 999 not found"
}
```

---

## 🧪 Testing Workflow

1. **Test with Postman First**
   - Import collection
   - Test all endpoints
   - Verify responses
   - Save example responses

2. **Frontend Integration**
   - Create API service layer
   - Implement authentication
   - Build UI components
   - Handle loading/error states

3. **End-to-End Testing**
   - Test complete workflows
   - Verify token handling
   - Test error scenarios
   - Check pagination

---

## 📞 Support & Resources

**Interactive API Documentation:**
http://localhost:8000/docs

**OpenAPI Schema:**
http://localhost:8000/openapi.json

**Backend Source Code:**
- Manager Endpoints: `app/api/endpoints/manager.py`
- Manager Service: `app/services/manager_service.py`
- Auth Endpoints: `app/api/endpoints/auth.py`

**Common Issues:**
- **401 Unauthorized:** Token missing or invalid
- **403 Forbidden:** Not a manager (check specialization field)
- **404 Not Found:** Resource doesn't exist
- **500 Internal Server Error:** Check backend logs

---

## ✅ Checklist for Frontend Developer

- [ ] Read FRONTEND_API_DOCUMENTATION.md
- [ ] Import Postman collection and test endpoints
- [ ] Create manager account for testing
- [ ] Set up API service layer in frontend
- [ ] Implement authentication flow
- [ ] Build agent management UI
- [ ] Implement ticket oversight features
- [ ] Add performance metrics dashboard
- [ ] Test error handling
- [ ] Implement loading states
- [ ] Add pagination support
- [ ] Test complete workflows

---

## 📝 Notes

**CORS Configuration:**
The backend is configured to accept requests from:
- `http://localhost:5173` (Vite)
- `http://localhost:3000` (Create React App)
- All origins (`*`) for development

**Date Format:**
All dates use ISO 8601 format: `2025-10-19T10:30:00Z`

**Pagination:**
Most list endpoints support `skip` and `limit` query parameters

**Manager Detection:**
The `specialization` field must contain "manager" or "admin" (case-insensitive)

---

## 🎉 Ready to Start!

You now have everything needed to build the Manager Dashboard:

1. ✅ Complete API documentation
2. ✅ Quick reference guide
3. ✅ Postman collection for testing
4. ✅ TypeScript types
5. ✅ React examples
6. ✅ Best practices

**Next Steps:**
1. Review the documentation
2. Test endpoints with Postman
3. Start building the frontend components
4. Refer back to documentation as needed

---

**Documentation Version:** 1.0  
**Created:** October 19, 2025  
**Backend Version:** v1  
**Status:** ✅ Ready for Frontend Development
