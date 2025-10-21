# ✅ SOLUTION: How to Register and Login as Manager

## Quick Answer

### 1. Register Manager (POST Request)

**Endpoint:** `POST http://localhost:8000/api/v1/auth/agent-register`

**Body:**
```json
{
  "firstname": "Test",
  "lastname": "Manager",
  "email": "manager@test.com",
  "password": "secret",
  "specialization": "manager",
  "isactive": true
}
```

### 2. Login as Manager (POST Request)

**Endpoint:** `POST http://localhost:8000/api/v1/auth/manager-login`

**Body:**
```json
{
  "email": "manager@test.com",
  "password": "secret"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGci...",
  "token_type": "bearer"
}
```

### 3. Use Manager Token

Add to all manager API requests:
```
Authorization: Bearer {access_token}
```

---

## 🔑 Key Points

### What Makes Someone a Manager?

The `specialization` field must contain:
- ✅ "manager"
- ✅ "admin"  
- ✅ "Manager"
- ✅ "System Admin"
- ❌ NOT "agent" or "support"

### Available Manager Endpoints

Once logged in, managers can access:
- `GET /api/v1/manager/agents` - View all agents
- `POST /api/v1/manager/agents` - Create new agents
- `PUT /api/v1/manager/agents/{id}` - Update agents
- `DELETE /api/v1/manager/agents/{id}` - Delete agents
- `GET /api/v1/manager/tickets` - View all tickets
- `GET /api/v1/manager/tickets/escalated` - View escalated tickets
- `POST /api/v1/manager/tickets/{id}/assign/{agent_id}` - Assign tickets
- `GET /api/v1/manager/metrics` - Performance metrics
- `GET /api/v1/manager/metrics/agent/{id}` - Agent performance

---

## 📋 Testing with PowerShell

### Register Manager
```powershell
$body = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' `
    -Method Post `
    -Body $body `
    -ContentType 'application/json'
```

### Login Manager
```powershell
$body = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' `
    -Method Post `
    -Body $body `
    -ContentType 'application/json'

$token = $response.access_token
Write-Host "Token: $token"
```

### Use Manager Token
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' `
    -Method Get `
    -Headers $headers
```

---

## 🌐 Testing with React/JavaScript

### Register
```javascript
const response = await fetch('http://localhost:8000/api/v1/auth/agent-register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstname: 'Test',
    lastname: 'Manager',
    email: 'manager@test.com',
    password: 'secret',
    specialization: 'manager',
    isactive: true
  })
});
const data = await response.json();
```

### Login
```javascript
const response = await fetch('http://localhost:8000/api/v1/auth/manager-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'manager@test.com',
    password: 'secret'
  })
});
const { access_token } = await response.json();
localStorage.setItem('token', access_token);
```

### Use Token
```javascript
const token = localStorage.getItem('token');
const response = await fetch('http://localhost:8000/api/v1/manager/agents', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
const agents = await response.json();
```

---

## 🐛 Troubleshooting

### Issue: "Email already registered"
**Solution:** Manager account already exists. Just login.

### Issue: "Incorrect email or password"
**Solution:** Double-check credentials or account might be inactive.

### Issue: "Insufficient permissions - Manager access required"
**Solution:** The `specialization` field doesn't contain "manager" or "admin". 
- Either create a new account with correct specialization
- Or update the database directly

### Issue: Internal Server Error
**Solution:** 
1. Check if backend server is running
2. Verify database is accessible
3. Check server logs for specific error
4. Ensure `supportagent` table exists with all columns

---

## 📊 Database Structure

The `supportagent` table should have:
```sql
CREATE TABLE supportagent (
    supportagentid SERIAL PRIMARY KEY,
    firstname VARCHAR(255) NOT NULL,
    lastname VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    specialization VARCHAR(255),
    isactive BOOLEAN DEFAULT TRUE
);
```

---

## ✅ Summary

1. **Register:** Use `/auth/agent-register` with `specialization: "manager"`
2. **Login:** Use `/auth/manager-login` 
3. **Use:** Add `Authorization: Bearer {token}` to all requests

**Test Credentials:**
- Email: `manager@test.com`
- Password: `secret`

---

Last Updated: October 19, 2025
