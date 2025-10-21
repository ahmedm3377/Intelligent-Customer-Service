# Agent Dashboard Troubleshooting Guide

## 🔍 Quick Diagnostic Steps

Since the backend agent endpoints ARE implemented, the error is likely due to one of these issues:

### 1. Backend Not Running
**Check:** Is the backend server running?

```bash
# Open terminal in backend directory
cd backend
uvicorn app.main:app --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

**Test:** Open http://localhost:8000/docs in browser - should show FastAPI documentation.

---

### 2. Authentication Issue
**Most Common Problem:** Not logged in as agent, or token expired.

**Solution:**
1. Go to http://localhost:5173/login
2. Select **"Agent"** role
3. Enter credentials:
   - Email: `agent@company.com`
   - Password: `agentpass123`
4. Click Login

**Check:** Open browser console (F12) and look for:
- `🔑 Token: Present` (should see this)
- `❌ Error: 401` (means you're not authenticated)

---

### 3. Agent Account Doesn't Exist
**Check:** Does the agent account exist in the database?

**Solution:** Run the seed script or create agent manually:

```python
# In backend Python console or seed script
from app.db.database import SessionLocal
from app.models.sql_models import SupportAgent
from app.core.security import get_password_hash

db = SessionLocal()

# Check if agent exists
agent = db.query(SupportAgent).filter(SupportAgent.email == "agent@company.com").first()

if not agent:
    # Create agent
    agent = SupportAgent(
        firstname="Test",
        lastname="Agent",
        email="agent@company.com",
        password_hash=get_password_hash("agentpass123"),
        specialization="Technical Support",
        isactive=True
    )
    db.add(agent)
    db.commit()
    print("Agent created!")
else:
    print("Agent already exists!")
```

---

### 4. CORS Issue
**Check:** Browser console shows CORS error?

**Solution:** Ensure backend has CORS configured for frontend URL:

```python
# In backend app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

### 5. Wrong API URL
**Check:** Is the frontend pointing to the right backend URL?

**Default:** `http://localhost:8000/api/v1`

**To change:** Create `.env` file in frontend directory:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## 🧪 Use the Debug Tool

**New Diagnostic Page:** http://localhost:5173/agent/debug

This page will:
1. ✅ Check backend connectivity
2. ✅ Verify auth token
3. ✅ Test all agent endpoints
4. ✅ Show detailed error messages

**How to use:**
1. Login as agent (or manager)
2. Navigate to `/agent/debug`
3. Click "Test Agent Login" or "Run All Tests"
4. Review results - will show exactly what's failing

---

## 📊 Check Browser Console

The dashboard now has enhanced logging. Open browser console (F12) and look for:

```
🔍 Loading agent dashboard data...
📍 API Base URL: http://localhost:8000/api/v1
🔑 Token: Present
📥 Fetching GET /agent/tickets...
✅ Tickets loaded: 3
📥 Fetching GET /agent/tickets/ai-referred...
✅ AI-referred tickets loaded: 1
```

**If you see errors:**
- `❌ Error loading tickets` - Check the status and detail
- `Status: 401` - Authentication problem (need to login)
- `Status: 404` - Endpoint not found (check backend routes)
- `Status: 500` - Backend error (check backend logs)
- No status - Backend not responding (is it running?)

---

## ✅ Step-by-Step Debug Process

### Step 1: Verify Backend Running
```bash
curl http://localhost:8000/docs
```
Should return HTML. If not, start backend.

### Step 2: Test Agent Login
```bash
# PowerShell
$body = @{
    email = "agent@company.com"
    password = "agentpass123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/agent-login" -Method Post -Body $body -ContentType "application/json"
$response.access_token
```

Should return a JWT token. If 401, agent doesn't exist.

### Step 3: Test Tickets Endpoint
```bash
# Using the token from step 2
$headers = @{ Authorization = "Bearer $token" }
$tickets = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/agent/tickets" -Headers $headers
$tickets
```

Should return ticket array. If 401, token invalid. If 404, endpoint wrong.

### Step 4: Login via Frontend
1. Go to http://localhost:5173/login
2. Select "Agent"
3. Enter credentials
4. Should redirect to /agent/dashboard

### Step 5: Use Debug Tool
1. Go to http://localhost:5173/agent/debug
2. Click "Run All Tests"
3. Review results

---

## 🐛 Common Error Messages & Solutions

### "Failed to load dashboard data"
**Cause:** Generic error  
**Solution:** Check browser console for specific error

### "Authentication failed. Please login again as an agent."
**Cause:** 401 error - not authenticated  
**Solution:** 
1. Logout
2. Login again as agent
3. Ensure you select "Agent" role, not "Customer"

### "Agent endpoints not found. Please ensure backend is running on port 8000."
**Cause:** 404 error - endpoints don't exist  
**Solution:**
1. Check backend is running
2. Check backend has agent routes registered
3. Verify URL is correct (http://localhost:8000)

### "Cannot connect to backend. Please ensure backend is running at http://localhost:8000"
**Cause:** No response from backend  
**Solution:**
1. Start backend: `uvicorn app.main:app --reload`
2. Check backend is on port 8000
3. Check firewall isn't blocking

### "CORS policy: No 'Access-Control-Allow-Origin' header"
**Cause:** CORS not configured  
**Solution:** Add CORS middleware in backend (see #4 above)

---

## 📝 Backend Verification Checklist

- [ ] Backend server is running (`uvicorn app.main:app --reload`)
- [ ] Can access http://localhost:8000/docs
- [ ] Agent endpoints visible in /docs (expand "Support Agent" section)
- [ ] Agent account exists in database
- [ ] Agent password is correct (`agentpass123`)
- [ ] CORS is configured for `http://localhost:5173`
- [ ] `/auth/agent-login` endpoint exists
- [ ] Can login successfully (test with curl/PowerShell)

---

## 🎯 Quick Fix Script

```powershell
# Run this in PowerShell to diagnose

Write-Host "=== Agent Dashboard Diagnostic ===" -ForegroundColor Cyan

# 1. Check backend
Write-Host "`n1. Checking backend..." -ForegroundColor Yellow
try {
    $docs = Invoke-WebRequest -Uri "http://localhost:8000/docs" -UseBasicParsing
    Write-Host "✅ Backend is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Start with: uvicorn app.main:app --reload" -ForegroundColor Yellow
    exit
}

# 2. Test agent login
Write-Host "`n2. Testing agent login..." -ForegroundColor Yellow
try {
    $body = @{ email = "agent@company.com"; password = "agentpass123" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/agent-login" -Method Post -Body $body -ContentType "application/json"
    Write-Host "✅ Agent login successful" -ForegroundColor Green
    $token = $response.access_token
} catch {
    Write-Host "❌ Agent login failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Agent account may not exist in database" -ForegroundColor Yellow
    exit
}

# 3. Test tickets endpoint
Write-Host "`n3. Testing GET /agent/tickets..." -ForegroundColor Yellow
try {
    $headers = @{ Authorization = "Bearer $token" }
    $tickets = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/agent/tickets" -Headers $headers
    Write-Host "✅ Tickets endpoint working: $($tickets.Count) tickets" -ForegroundColor Green
} catch {
    Write-Host "❌ Tickets endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Test AI-referred endpoint
Write-Host "`n4. Testing GET /agent/tickets/ai-referred..." -ForegroundColor Yellow
try {
    $aiTickets = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/agent/tickets/ai-referred" -Headers $headers
    Write-Host "✅ AI-referred endpoint working: $($aiTickets.Count) tickets" -ForegroundColor Green
} catch {
    Write-Host "❌ AI-referred endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Diagnostic Complete ===" -ForegroundColor Cyan
Write-Host "`nIf all tests passed, login at: http://localhost:5173/login" -ForegroundColor Green
Write-Host "Use debug tool at: http://localhost:5173/agent/debug" -ForegroundColor Green
```

---

## 📞 Still Not Working?

1. **Copy browser console output** (F12 → Console tab)
2. **Copy backend terminal output** (FastAPI logs)
3. **Run the debug tool** at `/agent/debug`
4. **Take screenshot** of error message
5. **Share details** with backend team

The enhanced logging will show exactly what's failing!

---

**Updated:** October 20, 2025
