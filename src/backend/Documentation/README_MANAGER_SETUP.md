# ✅ FINAL SOLUTION: Manager Registration & Login

## 🎯 How to Register and Login as Manager

### Quick Answer

**To create a manager account:**

1. **Use the agent registration endpoint:**
   ```
   POST http://localhost:8000/api/v1/auth/agent-register
   ```

2. **With this request body:**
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

3. **Then login at:**
   ```
   POST http://localhost:8000/api/v1/auth/manager-login
   ```

4. **With credentials:**
   ```json
   {
     "email": "manager@test.com",
     "password": "secret"
   }
   ```

---

## 📝 Complete PowerShell Script

Save this as `test_manager.ps1` and run it:

```powershell
# Manager Registration and Testing Script

Write-Host "=" * 80
Write-Host "MANAGER ACCOUNT REGISTRATION & TESTING"
Write-Host "=" * 80
Write-Host ""

# Configuration
$baseUrl = "http://localhost:8000/api/v1"
$managerEmail = "manager@test.com"
$managerPassword = "secret"

# Step 1: Register Manager
Write-Host "[Step 1] Registering Manager Account..."
$registerBody = @{
    firstname = "Test"
    lastname = "Manager"
    email = $managerEmail
    password = $managerPassword
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

try {
    $manager = Invoke-RestMethod -Uri "$baseUrl/auth/agent-register" `
        -Method Post `
        -Body $registerBody `
        -ContentType 'application/json'
    
    Write-Host "✅ SUCCESS! Manager registered"
    Write-Host "   ID: $($manager.supportagentid)"
    Write-Host "   Name: $($manager.firstname) $($manager.lastname)"
    Write-Host "   Email: $($manager.email)"
    Write-Host ""
} catch {
    if ($_.Exception.Message -like "*already registered*") {
        Write-Host "⚠️  Manager account already exists (this is okay)"
        Write-Host ""
    } else {
        Write-Host "❌ Registration failed: $($_.Exception.Message)"
        Write-Host ""
    }
}

# Step 2: Login as Manager
Write-Host "[Step 2] Logging in as Manager..."
$loginBody = @{
    email = $managerEmail
    password = $managerPassword
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/manager-login" `
        -Method Post `
        -Body $loginBody `
        -ContentType 'application/json'
    
    $token = $loginResponse.access_token
    Write-Host "✅ SUCCESS! Logged in"
    Write-Host "   Token: $($token.Substring(0, 20))..."
    Write-Host ""
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)"
    Write-Host ""
    exit 1
}

# Step 3: Test Manager Endpoints
Write-Host "[Step 3] Testing Manager Access - Get All Agents..."
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $agents = Invoke-RestMethod -Uri "$baseUrl/manager/agents" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ SUCCESS! Retrieved agents list"
    Write-Host "   Total Agents: $($agents.Count)"
    if ($agents.Count -gt 0) {
        Write-Host "   Agents:"
        $agents | ForEach-Object {
            Write-Host "   - [$($_.supportagentid)] $($_.firstname) $($_.lastname) ($($_.email))"
        }
    }
    Write-Host ""
} catch {
    Write-Host "❌ Failed to get agents: $($_.Exception.Message)"
    Write-Host ""
}

# Step 4: Get System Metrics
Write-Host "[Step 4] Getting System Metrics..."
try {
    $metrics = Invoke-RestMethod -Uri "$baseUrl/manager/metrics" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ SUCCESS! Retrieved system metrics"
    Write-Host "   Metrics:"
    $metrics.PSObject.Properties | ForEach-Object {
        Write-Host "   - $($_.Name): $($_.Value)"
    }
    Write-Host ""
} catch {
    Write-Host "❌ Failed to get metrics: $($_.Exception.Message)"
    Write-Host ""
}

# Step 5: Create a Test Agent
Write-Host "[Step 5] Creating a Test Agent..."
$agentBody = @{
    firstname = "Test"
    lastname = "Agent"
    email = "agent@test.com"
    password = "agent123"
    specialization = "Technical Support"
    isactive = $true
} | ConvertTo-Json

try {
    $newAgent = Invoke-RestMethod -Uri "$baseUrl/manager/agents" `
        -Method Post `
        -Body $agentBody `
        -ContentType 'application/json' `
        -Headers $headers
    
    Write-Host "✅ SUCCESS! Created test agent"
    Write-Host "   ID: $($newAgent.supportagentid)"
    Write-Host "   Name: $($newAgent.firstname) $($newAgent.lastname)"
    Write-Host ""
} catch {
    if ($_.Exception.Message -like "*already*") {
        Write-Host "⚠️  Test agent already exists (this is okay)"
        Write-Host ""
    } else {
        Write-Host "❌ Failed to create agent: $($_.Exception.Message)"
        Write-Host ""
    }
}

# Summary
Write-Host "=" * 80
Write-Host "✅ TESTING COMPLETE!"
Write-Host "=" * 80
Write-Host ""
Write-Host "Manager Credentials:"
Write-Host "  Email: $managerEmail"
Write-Host "  Password: $managerPassword"
Write-Host ""
Write-Host "Manager Login Endpoint:"
Write-Host "  POST $baseUrl/auth/manager-login"
Write-Host ""
Write-Host "Manager Dashboard Endpoints:"
Write-Host "  GET  $baseUrl/manager/agents"
Write-Host "  POST $baseUrl/manager/agents"
Write-Host "  GET  $baseUrl/manager/tickets"
Write-Host "  GET  $baseUrl/manager/metrics"
Write-Host ""
```

---

## 🚀 Quick Start

### Step 1: Ensure Server is Running
```powershell
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
uvicorn app.main:app --reload
```

Wait for:
```
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Step 2: Open New Terminal and Run Test Script
```powershell
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
.\test_manager.ps1
```

### Step 3: Use Manager Credentials
- **Email:** manager@test.com
- **Password:** secret

---

## 🔑 Key Information

### What Makes Someone a Manager?

The `specialization` field must contain:
- ✅ "manager" (case-insensitive)
- ✅ "admin"
- ✅ "Manager"
- ✅ "System Administrator"

**Examples:**
- `"manager"` → Manager ✅
- `"admin"` → Manager ✅
- `"Technical Support Manager"` → Manager ✅
- `"agent"` → Not a manager ❌
- `"support"` → Not a manager ❌

### Authentication Endpoints

1. **Customer Registration & Login:**
   - Register: `POST /api/v1/auth/register`
   - Login: `POST /api/v1/auth/login`
   - Role: `customer`

2. **Agent Registration & Login:**
   - Register: `POST /api/v1/auth/agent-register` (with `specialization: "agent"`)
   - Login: `POST /api/v1/auth/agent-login`
   - Role: `agent`

3. **Manager Registration & Login:**
   - Register: `POST /api/v1/auth/agent-register` (with `specialization: "manager"`)
   - Login: `POST /api/v1/auth/manager-login`
   - Role: `manager`

### Manager Capabilities

Once authenticated as a manager, you can:

**Agent Management:**
- Create, view, update, delete agents
- Assign specializations
- Activate/deactivate accounts

**Ticket Management:**
- View all tickets across all customers
- Assign tickets to agents
- Escalate tickets
- Monitor ticket status

**Analytics:**
- System-wide performance metrics
- Individual agent performance
- Ticket trends and patterns
- Response time statistics

---

## 🐛 Troubleshooting

### Issue: Server not responding
**Check:**
```powershell
# Is server running?
Get-Process -Name python | Where-Object { $_.CommandLine -like "*uvicorn*" }

# Can you reach it?
Invoke-RestMethod -Uri 'http://localhost:8000/' -Method Get
```

**Solution:**
```powershell
# Start server
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
uvicorn app.main:app --reload
```

### Issue: "Email already registered"
**This is actually good!** It means the manager account already exists.

**Solution:** Just login instead:
```powershell
$body = @{ email = "manager@test.com"; password = "secret" } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $body -ContentType 'application/json'
```

### Issue: "Internal Server Error"
**Possible causes:**
1. Database not running
2. Database connection error
3. Missing database tables

**Check database connection:**
```powershell
# Look in app/core/config.py for DATABASE_URL
# Ensure PostgreSQL is running
```

**Recreate tables:**
The `app/main.py` should have:
```python
Base.metadata.create_all(bind=engine)
```

This creates tables on startup.

### Issue: "Insufficient permissions"
**Problem:** Account exists but `specialization` doesn't include "manager"

**Solution:** Update the database:
```sql
UPDATE supportagent 
SET specialization = 'manager' 
WHERE email = 'manager@test.com';
```

---

## 📚 API Documentation

### Register Manager
```http
POST /api/v1/auth/agent-register
Content-Type: application/json

{
  "firstname": "Test",
  "lastname": "Manager",
  "email": "manager@test.com",
  "password": "secret",
  "specialization": "manager",
  "isactive": true
}
```

**Response (201 Created):**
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

### Login Manager
```http
POST /api/v1/auth/manager-login
Content-Type: application/json

{
  "email": "manager@test.com",
  "password": "secret"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Use Manager Endpoints
```http
GET /api/v1/manager/agents
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
[
  {
    "supportagentid": 1,
    "firstname": "Test",
    "lastname": "Manager",
    "email": "manager@test.com",
    "specialization": "manager",
    "isactive": true
  }
]
```

---

## ✅ Success Indicators

You'll know everything is working when:

1. ✅ Server starts without errors
2. ✅ Registration returns 201 Created with manager details
3. ✅ Login returns JWT token
4. ✅ `/manager/agents` endpoint returns agent list
5. ✅ `/manager/metrics` endpoint returns system metrics

---

## 📖 Additional Resources

- **API Documentation:** http://localhost:8000/docs
- **OpenAPI Schema:** http://localhost:8000/openapi.json
- **Manager Service Code:** `app/services/manager_service.py`
- **Auth Endpoints Code:** `app/api/endpoints/auth.py`

---

## 🎉 Next Steps

After successfully logging in as manager:

1. **Create Additional Managers:**
   ```powershell
   # Just change the email
   $body = @{
       firstname = "John"
       lastname = "Admin"
       email = "john@admin.com"
       password = "admin123"
       specialization = "System Administrator"
       isactive = $true
   } | ConvertTo-Json
   ```

2. **Create Support Agents:**
   ```powershell
   # Use same endpoint but with different specialization
   $body = @{
       firstname = "Jane"
       lastname = "Support"
       email = "jane@support.com"
       password = "support123"
       specialization = "Technical Support"
       isactive = $true
   } | ConvertTo-Json
   ```

3. **Integrate with Frontend:**
   - Add manager login page
   - Add manager dashboard
   - Use manager endpoints for admin features

---

Last Updated: October 19, 2025  
Server: http://localhost:8000  
Manager Email: manager@test.com  
Manager Password: secret  

✅ **You now have everything you need to create and use manager accounts!**
