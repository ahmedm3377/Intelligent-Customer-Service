# Manager Dashboard Metrics Not Loading - Diagnostic Guide

## Current Issue
The Manager Dashboard is showing all zeros even after seeding the database:
- Total Tickets: 0
- Active Agents: 0/0
- Avg Resolution: 0.0h
- Satisfaction: 0.0%
- Tickets by Status: "No ticket data available"

## Step-by-Step Diagnostic

### Step 1: Check Browser Console
1. Open the dashboard: `http://localhost:5174/manager/dashboard`
2. Press **F12** to open Developer Tools
3. Go to the **Console** tab
4. Look for these log messages (with emojis):

```
🔄 Loading dashboard data...
✅ Metrics data received: {...}
   - Type: object
   - Keys: [...]
   - Total tickets: 20
   - Active agents: 3
   - Tickets by status: {...}
✅ Escalated tickets received: [...]
   - Count: 4
📊 Safe metrics object created: {...}
```

### Step 2: What the Console Logs Mean

#### ✅ If you see the logs with actual data:
```
✅ Metrics data received: { total_tickets: 20, active_agents: 3, ... }
```
**Meaning**: Frontend is receiving data correctly. The issue might be with how it's being displayed.

#### ❌ If you see an error:
```
❌ Error loading dashboard: Error: ...
   - Error message: Network Error
   - Error response: {...}
   - Error status: 404
```
**Meaning**: The backend endpoint doesn't exist or there's a network issue.

#### ⚠️ If you see zeros in the logs:
```
✅ Metrics data received: { total_tickets: 0, active_agents: 0, ... }
```
**Meaning**: Backend is responding but returning zeros. The metrics calculation logic isn't working.

### Step 3: Check Network Tab
1. Open Developer Tools (**F12**)
2. Go to **Network** tab
3. Reload the page
4. Find the request to `manager/metrics`
5. Click on it to see details:

**Check the Status Code:**
- `200 OK` → Request succeeded, check response data
- `401 Unauthorized` → Need to re-login
- `404 Not Found` → Endpoint doesn't exist
- `500 Internal Server Error` → Backend error

**Check the Response:**
- Click on the request
- Go to "Response" or "Preview" tab
- See what data is being returned

### Step 4: Test the Backend Endpoint Directly

#### Option A: Use FastAPI Docs
1. Go to: `http://localhost:8000/docs`
2. Find the `/manager/metrics` endpoint
3. Click "Try it out"
4. Add your authorization token
5. Execute and see the response

#### Option B: Use PowerShell
```powershell
# Get your token first (login to get it from localStorage)
$token = "your_actual_jwt_token_here"

$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:8000/api/v1/manager/metrics" -Method GET -Headers $headers | ConvertTo-Json -Depth 10
```

### Step 5: Common Issues and Solutions

#### Issue 1: Backend Endpoint Not Implemented
**Symptoms**: 404 error, "endpoint not found"

**Check if the endpoint exists in your backend:**
```python
# Should be in: app/api/endpoints/*.py
@router.get("/manager/metrics")
async def get_performance_metrics(...):
    # Implementation
```

**Solution**: Implement the `/manager/metrics` endpoint in the backend.

#### Issue 2: Metrics Calculation Returns Zeros
**Symptoms**: API returns 200 but all values are 0

**Possible causes:**
1. Database queries aren't finding the seeded data
2. The metrics calculation logic has bugs
3. Data exists but in wrong format

**Solution**: Check backend logs and add print statements to see what data is being queried.

#### Issue 3: Authentication Token Expired
**Symptoms**: 401 Unauthorized error

**Solution**:
1. Click "Logout" in the navbar
2. Log in again as manager
3. Refresh the dashboard

#### Issue 4: CORS Error
**Symptoms**: "CORS policy" error in console

**Solution**: Check backend CORS configuration:
```python
# app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Step 6: Backend Metrics Endpoint Template

If the endpoint doesn't exist, here's what it should look like:

```python
# app/api/endpoints/manager.py (or similar)
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.models.sql_models import SupportTicket, SupportAgent
from sqlalchemy import select, func
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/manager/metrics")
async def get_performance_metrics(
    start_date: str = None,
    end_date: str = None,
    db: AsyncSession = Depends(get_db)
):
    # Calculate date range
    end = datetime.utcnow()
    start = end - timedelta(days=30)  # Last 30 days by default
    
    # Get total tickets
    result = await db.execute(select(func.count(SupportTicket.supportticketid)))
    total_tickets = result.scalar() or 0
    
    # Get tickets by status
    result = await db.execute(
        select(SupportTicket.status, func.count(SupportTicket.supportticketid))
        .group_by(SupportTicket.status)
    )
    tickets_by_status = {row[0]: row[1] for row in result.all()}
    
    # Get agent count
    result = await db.execute(select(func.count(SupportAgent.supportagentid)))
    total_agents = result.scalar() or 0
    
    result = await db.execute(
        select(func.count(SupportAgent.supportagentid))
        .where(SupportAgent.isactive == True)
    )
    active_agents = result.scalar() or 0
    
    # Calculate average resolution time
    result = await db.execute(
        select(func.avg(
            func.extract('epoch', SupportTicket.resolvedat - SupportTicket.createdat) / 3600
        ))
        .where(SupportTicket.resolvedat.isnot(None))
    )
    avg_resolution_time = result.scalar() or 0.0
    
    # Return metrics
    return {
        "period": {
            "start": start.isoformat(),
            "end": end.isoformat()
        },
        "total_tickets": total_tickets,
        "tickets_by_status": tickets_by_status,
        "average_resolution_time_hours": float(avg_resolution_time),
        "agent_count": total_agents,
        "active_agents": active_agents,
        "ai_response_accuracy": 0.85,  # Calculate based on your AI logic
        "customer_satisfaction_score": 0.9  # Calculate based on feedback
    }
```

### Step 7: What to Report

If you need help, provide:

1. **Console logs** (copy/paste the entire console output)
2. **Network tab response** (what the API actually returns)
3. **Backend logs** (terminal where uvicorn is running)
4. **Error messages** (any red errors in console)
5. **Status code** (from Network tab)

### Quick Test Commands

**Check if backend is running:**
```powershell
Invoke-WebRequest -Uri "http://localhost:8000/docs" -Method GET
```

**Check if database has data:**
```powershell
cd "D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
python -c "import asyncio; from app.db.database import get_db; from app.models.sql_models import SupportTicket; from sqlalchemy import select, func; async def check(): async for db in get_db(): result = await db.execute(select(func.count(SupportTicket.supportticketid))); print(f'Total tickets: {result.scalar()}'); break; asyncio.run(check())"
```

## Expected Console Output (When Working)

```
🔄 Loading dashboard data...
✅ Metrics data received: {
    period: { start: "2024-10-19T...", end: "2024-11-19T..." },
    total_tickets: 20,
    tickets_by_status: { Open: 4, "In Progress": 4, Resolved: 4, Closed: 4, Escalated: 4 },
    average_resolution_time_hours: 5.2,
    agent_count: 3,
    active_agents: 3,
    ai_response_accuracy: 0.85,
    customer_satisfaction_score: 0.9
}
   - Type: object
   - Keys: ["period", "total_tickets", "tickets_by_status", ...]
   - Total tickets: 20
   - Active agents: 3
   - Tickets by status: { Open: 4, In Progress: 4, ... }
✅ Escalated tickets received: [...]
   - Count: 4
📊 Safe metrics object created: {
    period: { start: "...", end: "..." },
    total_tickets: 20,
    tickets_by_status: {...},
    average_resolution_time_hours: 5.2,
    agent_count: 3,
    active_agents: 3,
    ai_response_accuracy: 0.85,
    customer_satisfaction_score: 0.9
}
```

## Next Steps

1. **Open the dashboard and check the console** - This is the most important step!
2. **Look at the Network tab** - See what the API is actually returning
3. **Check if the backend endpoint exists** - Go to `/docs`
4. **Report back with the console logs** - So we can help debug further

The enhanced logging will tell us exactly what's happening!
