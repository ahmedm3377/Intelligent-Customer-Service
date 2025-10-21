# Manager Registration & Login Guide

## 🎯 How to Register and Login as Manager

There are now **TWO ways** to create a manager account:

---

## Method 1: Using the Agent Registration Endpoint (NEW & EASIEST)

### Step 1: Register Manager Account

**Endpoint:** `POST /api/v1/auth/agent-register`

**Request Body:**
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

**PowerShell Command:**
```powershell
$body = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' -Method Post -Body $body -ContentType 'application/json'
```

**cURL Command (Git Bash/Linux):**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/agent-register" \
  -H "Content-Type: application/json" \
  -d '{
    "firstname": "Test",
    "lastname": "Manager",
    "email": "manager@test.com",
    "password": "secret",
    "specialization": "manager",
    "isactive": true
  }'
```

**Expected Response:**
```json
{
  "supportagentid": 1,
  "firstname": "Test",
  "lastname": "Manager",
  "email": "manager@test.com",
  "specialization": "manager",
  "isactive": true
}
```

### Step 2: Login as Manager

**Endpoint:** `POST /api/v1/auth/manager-login`

**Request Body:**
```json
{
  "email": "manager@test.com",
  "password": "secret"
}
```

**PowerShell Command:**
```powershell
$body = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $body -ContentType 'application/json'
$token = $response.access_token
Write-Host "Token: $token"
```

**cURL Command:**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/manager-login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "manager@test.com",
    "password": "secret"
  }'
```

**Expected Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

## Method 2: Using Manager Endpoint (Requires Existing Manager)

This method requires an existing manager to create new managers.

**Endpoint:** `POST /api/v1/manager/agents`

**Headers:**
```
Authorization: Bearer {MANAGER_TOKEN}
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstname": "Another",
  "lastname": "Manager",
  "email": "manager2@test.com",
  "password": "secret",
  "specialization": "manager",
  "isactive": true
}
```

---

## 🔑 Key Points About Manager Accounts

### What Makes an Account a Manager?

The `specialization` field must contain **"manager"** or **"admin"** (case-insensitive).

Examples:
- ✅ `"manager"` - Works
- ✅ `"Manager"` - Works
- ✅ `"admin"` - Works
- ✅ `"Senior Manager"` - Works
- ✅ `"System Admin"` - Works
- ❌ `"agent"` - Does NOT work
- ❌ `"Technical Support"` - Does NOT work

### Manager Login Requirements

1. **Email must exist** in `supportagent` table
2. **Account must be active** (`isactive = true`)
3. **Password must match**
4. **Specialization must contain** "manager" or "admin"

If any of these fail, you'll get:
- 401 Unauthorized (wrong email/password or inactive)
- 403 Forbidden (not a manager)

---

## 📋 Complete Testing Flow

### 1. Register Manager
```powershell
$body = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' -Method Post -Body $body -ContentType 'application/json'
```

### 2. Login as Manager
```powershell
$body = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $body -ContentType 'application/json'
$token = $response.access_token
```

### 3. Test Manager Endpoint (Get All Agents)
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Get -Headers $headers
```

### 4. Create Another Agent
```powershell
$body = @{
    firstname = "John"
    lastname = "Doe"
    email = "john@test.com"
    password = "agent123"
    specialization = "Technical Support"
    isactive = $true
} | ConvertTo-Json

$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Post -Body $body -Headers $headers -ContentType 'application/json'
```

---

## 🚀 Quick Start Script

Save this as `test_manager.ps1`:

```powershell
# Step 1: Register Manager
Write-Host "Step 1: Registering Manager..." -ForegroundColor Cyan
$registerBody = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' -Method Post -Body $registerBody -ContentType 'application/json'
    Write-Host "✅ Manager registered successfully!" -ForegroundColor Green
    Write-Host "   ID: $($registerResponse.supportagentid)" -ForegroundColor White
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "⚠️  Manager already exists, proceeding to login..." -ForegroundColor Yellow
    } else {
        Write-Host "❌ Registration failed: $_" -ForegroundColor Red
        exit 1
    }
}

# Step 2: Login
Write-Host "`nStep 2: Logging in as Manager..." -ForegroundColor Cyan
$loginBody = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $loginBody -ContentType 'application/json'
    $token = $loginResponse.access_token
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "   Token: $($token.Substring(0,50))..." -ForegroundColor White
} catch {
    Write-Host "❌ Login failed: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Test Manager Endpoint
Write-Host "`nStep 3: Testing Manager Endpoint (Get All Agents)..." -ForegroundColor Cyan
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $agents = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Get -Headers $headers
    Write-Host "✅ Manager endpoint working!" -ForegroundColor Green
    Write-Host "   Found $($agents.Count) agent(s)" -ForegroundColor White
    
    foreach ($agent in $agents) {
        Write-Host "   - $($agent.firstname) $($agent.lastname) ($($agent.email))" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Manager endpoint test failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉 All tests passed! Manager account is working correctly." -ForegroundColor Green
Write-Host "`n📋 Save this token for frontend testing:" -ForegroundColor Cyan
Write-Host $token -ForegroundColor White
```

Run it:
```powershell
.\test_manager.ps1
```

---

## 🌐 Using in Frontend (React)

### Register Manager
```typescript
const registerManager = async () => {
  const response = await fetch('http://localhost:8000/api/v1/auth/agent-register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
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
  console.log('Manager registered:', data);
};
```

### Login Manager
```typescript
const loginManager = async () => {
  const response = await fetch('http://localhost:8000/api/v1/auth/manager-login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'manager@test.com',
      password: 'secret'
    })
  });
  
  const data = await response.json();
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('role', 'manager');
  console.log('Login successful:', data);
};
```

### Use Manager Token
```typescript
const getAllAgents = async () => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:8000/api/v1/manager/agents', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const agents = await response.json();
  console.log('Agents:', agents);
};
```

---

## 🔧 Troubleshooting

### Error: 400 "Email already registered"
**Solution:** The manager account already exists. Proceed to login.

### Error: 401 "Incorrect email or password"
**Solution:** Check email and password are correct, or account might be inactive.

### Error: 403 "Insufficient permissions - Manager access required"
**Solution:** The account exists but specialization doesn't contain "manager" or "admin". Update the database or create a new account with correct specialization.

### Error: CORS issue
**Solution:** Backend is already configured for CORS. Make sure backend is running on port 8000.

---

## 📊 Database Check

To verify manager in database (PostgreSQL):

```sql
-- Check if manager exists
SELECT supportagentid, firstname, lastname, email, specialization, isactive
FROM supportagent
WHERE email = 'manager@test.com';

-- Update existing agent to manager
UPDATE supportagent
SET specialization = 'manager'
WHERE email = 'manager@test.com';
```

---

## ✅ Summary

1. **Register:** Use `/auth/agent-register` with `specialization: "manager"`
2. **Login:** Use `/auth/manager-login` with email and password
3. **Use:** Include JWT token in `Authorization: Bearer {token}` header
4. **Create more:** Use `/manager/agents` endpoint with manager token

**Default Test Credentials:**
- Email: `manager@test.com`
- Password: `secret`

---

**Last Updated:** October 19, 2025
