# Manager Registration & Login - Complete Guide

## ✅ SOLUTION SUMMARY

To create a manager account, use the **`/api/v1/auth/agent-register`** endpoint with `specialization: "manager"`.

---

## 📋 Quick Start

### Step 1: Register Manager Account

**PowerShell:**
```powershell
$body = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' `
    -Method Post `
    -Body $body `
    -ContentType 'application/json'

Write-Host "Manager created with ID: $($response.supportagentid)"
```

**cURL (CMD):**
```cmd
curl -X POST "http://localhost:8000/api/v1/auth/agent-register" ^
  -H "Content-Type: application/json" ^
  -d "{\"firstname\":\"Test\",\"lastname\":\"Manager\",\"email\":\"manager@test.com\",\"password\":\"secret\",\"specialization\":\"manager\",\"isactive\":true}"
```

### Step 2: Login as Manager

**PowerShell:**
```powershell
$body = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' `
    -Method Post `
    -Body $body `
    -ContentType 'application/json'

$token = $loginResponse.access_token
Write-Host "Token: $token"
```

### Step 3: Use Manager Token

**PowerShell:**
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

# Get all agents
$agents = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' `
    -Method Get `
    -Headers $headers

$agents | ConvertTo-Json
```

---

## 🔧 Alternative: Direct Database Method

If the API endpoint has issues, you can create the manager directly in the database:

### Option A: Using Python Script

Create `create_manager.py`:
```python
from app.db.database import SessionLocal
from app.services.manager_service import ManagerService

db = SessionLocal()
manager_service = ManagerService(db)

manager = manager_service.create_agent(
    firstname="Test",
    lastname="Manager",
    email="manager@test.com",
    password="secret",
    specialization="manager",
    is_active=True
)

print(f"✅ Manager created! ID: {manager.supportagentid}")
db.close()
```

Run it:
```powershell
python create_manager.py
```

### Option B: Using PostgreSQL Directly

```sql
-- First, you need to hash the password
-- Python: from app.core.security import get_password_hash; print(get_password_hash("secret"))

INSERT INTO supportagent (firstname, lastname, email, password, specialization, isactive)
VALUES ('Test', 'Manager', 'manager@test.com', '<hashed_password>', 'manager', true);
```

---

## 🔑 How Manager Authentication Works

### Role Detection
The system identifies managers by checking if the `specialization` field contains:
- "manager" (case-insensitive)
- "admin" (case-insensitive)

### Three Separate Login Endpoints

1. **Customer Login:** `/api/v1/auth/login`
   - For customer accounts
   - Returns token with `role: "customer"`

2. **Agent Login:** `/api/v1/auth/agent-login`
   - For support agents
   - Returns token with `role: "agent"`

3. **Manager Login:** `/api/v1/auth/manager-login`
   - For managers/admins only
   - Verifies `specialization` contains "manager" or "admin"
   - Returns token with `role: "manager"`

### Password Security
- Passwords are hashed using bcrypt with SHA-256 pre-hashing
- Never store plain text passwords
- Hashing happens automatically in `manager_service.create_agent()`

---

## 🎯 Manager Endpoints

Once logged in as a manager, you can access:

### Agent Management
- `GET /api/v1/manager/agents` - List all agents
- `POST /api/v1/manager/agents` - Create new agent
- `GET /api/v1/manager/agents/{id}` - Get agent details
- `PUT /api/v1/manager/agents/{id}` - Update agent
- `DELETE /api/v1/manager/agents/{id}` - Delete agent

### Ticket Management
- `GET /api/v1/manager/tickets` - View all tickets
- `GET /api/v1/manager/tickets/escalated` - View escalated tickets
- `GET /api/v1/manager/tickets/{id}` - Get ticket details
- `POST /api/v1/manager/tickets/{id}/assign/{agent_id}` - Assign ticket to agent
- `PUT /api/v1/manager/tickets/{id}/escalate` - Escalate ticket

### Analytics & Reporting
- `GET /api/v1/manager/metrics` - System performance metrics
- `GET /api/v1/manager/metrics/agent/{id}` - Individual agent performance
- `GET /api/v1/manager/metrics/ticket-trends` - Ticket analytics

---

## 🐛 Troubleshooting

### Problem: "Email already registered"
**Solution:** The manager account already exists. Try logging in instead.

```powershell
# Try logging in
$body = @{ email = "manager@test.com"; password = "secret" } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $body -ContentType 'application/json'
```

### Problem: "Insufficient permissions - Manager access required"
**Solution:** The account exists but `specialization` doesn't contain "manager" or "admin".

Fix it:
```sql
UPDATE supportagent 
SET specialization = 'manager' 
WHERE email = 'manager@test.com';
```

### Problem: "Incorrect email or password"
**Solutions:**
1. Double-check the email and password
2. Ensure the account is active: `isactive = true`
3. Reset password if needed:
   ```sql
   -- Get hashed password first from Python
   UPDATE supportagent 
   SET password = '<new_hashed_password>' 
   WHERE email = 'manager@test.com';
   ```

### Problem: "Internal Server Error (500)"
**Solutions:**
1. Check if database is running
2. Verify database connection in `app/core/config.py`
3. Check server logs for specific error
4. Ensure `supportagent` table exists with all columns:
   - supportagentid
   - firstname
   - lastname
   - email
   - password
   - specialization
   - isactive

### Problem: "Cannot connect to server"
**Solution:** Start the FastAPI server:
```powershell
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
uvicorn app.main:app --reload
```

---

## 📊 Database Schema

The `supportagent` table structure:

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

## 🔍 Verification

After creating the manager, verify it works:

### 1. Check Database
```sql
SELECT supportagentid, firstname, lastname, email, specialization, isactive 
FROM supportagent 
WHERE email = 'manager@test.com';
```

### 2. Test Login
```powershell
$body = @{ email = "manager@test.com"; password = "secret" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $body -ContentType 'application/json'
Write-Host "✅ Login successful! Token: $($response.access_token)"
```

### 3. Test Manager Endpoint
```powershell
$headers = @{ Authorization = "Bearer $($response.access_token)" }
$agents = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Get -Headers $headers
Write-Host "✅ Manager access confirmed! Found $($agents.Count) agents"
```

---

## 📱 React/Frontend Integration

### Registration Component
```typescript
const registerManager = async () => {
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
  
  if (response.ok) {
    const data = await response.json();
    console.log('Manager created:', data);
  }
};
```

### Login Component
```typescript
const loginManager = async (email: string, password: string) => {
  const response = await fetch('http://localhost:8000/api/v1/auth/manager-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (response.ok) {
    const { access_token } = await response.json();
    localStorage.setItem('token', access_token);
    localStorage.setItem('role', 'manager');
  }
};
```

### Protected Manager Route
```typescript
const ManagerDashboard = () => {
  const [agents, setAgents] = useState([]);
  
  useEffect(() => {
    const fetchAgents = async () => {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/v1/manager/agents', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAgents(data);
      }
    };
    
    fetchAgents();
  }, []);
  
  return (
    <div>
      <h1>Manager Dashboard</h1>
      <h2>Agents ({agents.length})</h2>
      {/* Render agents */}
    </div>
  );
};
```

---

## 📚 Complete Workflow Example

```powershell
# 1. Start Server
cd "d:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "uvicorn app.main:app --reload"

# Wait 5 seconds
Start-Sleep -Seconds 5

# 2. Register Manager
$body = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

try {
    $manager = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' `
        -Method Post `
        -Body $body `
        -ContentType 'application/json'
    Write-Host "✅ Manager registered! ID: $($manager.supportagentid)"
} catch {
    Write-Host "⚠️ Registration failed (may already exist): $($_.Exception.Message)"
}

# 3. Login
$loginBody = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' `
    -Method Post `
    -Body $loginBody `
    -ContentType 'application/json'

$token = $loginResponse.access_token
Write-Host "✅ Logged in! Token: $token"

# 4. Test Manager Access
$headers = @{
    Authorization = "Bearer $token"
}

$agents = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' `
    -Method Get `
    -Headers $headers

Write-Host "✅ Manager access confirmed! Agents:"
$agents | Format-Table supportagentid, firstname, lastname, email, specialization, isactive

# 5. Get Metrics
$metrics = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/metrics' `
    -Method Get `
    -Headers $headers

Write-Host "✅ System Metrics:"
$metrics | ConvertTo-Json

Write-Host "`n✅ All tests passed!"
```

---

## ✅ Summary

**Manager Registration:**
- Endpoint: `POST /api/v1/auth/agent-register`
- Key field: `specialization: "manager"`

**Manager Login:**
- Endpoint: `POST /api/v1/auth/manager-login`
- Returns JWT with `role: "manager"`

**Manager Endpoints:**
- All under `/api/v1/manager/*`
- Require `Authorization: Bearer {token}` header

**Test Credentials:**
- Email: `manager@test.com`
- Password: `secret`

---

Last Updated: October 19, 2025
Server: http://localhost:8000
API Docs: http://localhost:8000/docs
