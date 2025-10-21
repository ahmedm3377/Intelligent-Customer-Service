# Manager Dashboard Showing All Zeros - Troubleshooting Guide

## Issue
The Manager Dashboard displays all zeros:
- Total Tickets: 0
- Active Agents: 0/0
- Avg Resolution: 0.0h
- Satisfaction: 0.0%

## Possible Causes

### 1. **Backend Has No Data Yet** (Most Likely)
If your database is empty or has just been initialized, the backend will correctly return zeros.

**Check by opening browser DevTools:**
1. Press `F12` to open DevTools
2. Go to **Console** tab
3. Look for these logs:
   ```
   Metrics data received: { ... }
   Escalated tickets received: [ ... ]
   ```
4. Expand the objects to see the actual data

**Expected when database is empty:**
```json
{
  "period": { "start": "...", "end": "..." },
  "total_tickets": 0,
  "tickets_by_status": {},
  "average_resolution_time_hours": 0,
  "agent_count": 0,
  "active_agents": 0,
  "ai_response_accuracy": 0,
  "customer_satisfaction_score": 0
}
```

### 2. **Backend Not Running**
If the backend isn't running, you'll see an error instead of zeros.

**Check:**
```powershell
cd D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend
# Check if uvicorn is running
Get-Process | Where-Object {$_.ProcessName -like "*python*"}
```

**Start backend if not running:**
```powershell
cd D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend
# Activate virtual environment (if using one)
# .\venv\Scripts\Activate.ps1
# OR use conda
# conda activate your_env_name

# Run the backend
uvicorn app.main:app --reload
```

### 3. **Database Not Initialized**
The database tables exist but have no data.

**Solution: Seed the database with test data**

#### Create Test Data Script
Create a file `D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend\seed_test_data.py`:

```python
import asyncio
from datetime import datetime, timedelta
from app.db.database import get_db
from app.models.sql_models import Customer, SupportAgent, SupportTicket
from app.core.security import get_password_hash
from sqlalchemy import select

async def seed_data():
    """Seed the database with test data for testing the manager dashboard"""
    
    async for db in get_db():
        try:
            # Create test customers
            print("Creating test customers...")
            for i in range(1, 6):
                customer = Customer(
                    email=f"customer{i}@test.com",
                    password_hash=get_password_hash("password123"),
                    first_name=f"Customer{i}",
                    last_name=f"Test{i}"
                )
                db.add(customer)
            
            await db.commit()
            
            # Get customer IDs
            result = await db.execute(select(Customer))
            customers = result.scalars().all()
            print(f"Created {len(customers)} customers")
            
            # Create test agents
            print("Creating test agents...")
            for i in range(1, 4):
                agent = SupportAgent(
                    email=f"agent{i}@test.com",
                    password_hash=get_password_hash("password123"),
                    first_name=f"Agent{i}",
                    last_name=f"Support{i}",
                    specialization=["Technical", "Billing", "General"][i-1],
                    is_active=True
                )
                db.add(agent)
            
            await db.commit()
            
            # Get agent IDs
            result = await db.execute(select(SupportAgent))
            agents = result.scalars().all()
            print(f"Created {len(agents)} agents")
            
            # Create test tickets
            print("Creating test tickets...")
            statuses = ["Open", "In Progress", "Resolved", "Closed", "Escalated"]
            
            for i in range(1, 21):  # Create 20 test tickets
                ticket = SupportTicket(
                    customer_id=customers[i % len(customers)].customer_id,
                    support_agent_id=agents[i % len(agents)].support_agent_id if i % 3 != 0 else None,
                    issue_description=f"Test issue #{i}: Sample problem description",
                    status=statuses[i % len(statuses)],
                    created_at=datetime.utcnow() - timedelta(days=i),
                    ai_response=f"AI suggested solution for issue #{i}" if i % 2 == 0 else None,
                    ai_confidence_score=0.85 if i % 2 == 0 else None
                )
                
                # Set resolved_at for resolved/closed tickets
                if ticket.status in ["Resolved", "Closed"]:
                    ticket.resolved_at = datetime.utcnow() - timedelta(days=i-1)
                
                db.add(ticket)
            
            await db.commit()
            print("Created 20 test tickets")
            
            print("\n✅ Database seeded successfully!")
            print("\nTest Accounts Created:")
            print("Customers: customer1@test.com to customer5@test.com (password: password123)")
            print("Agents: agent1@test.com to agent3@test.com (password: password123)")
            print("\nYou should now see data in the Manager Dashboard!")
            
        except Exception as e:
            print(f"❌ Error seeding database: {e}")
            await db.rollback()
        finally:
            await db.close()
            break

if __name__ == "__main__":
    asyncio.run(seed_data())
```

**Run the seed script:**
```powershell
cd D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend
python seed_test_data.py
```

### 4. **Authentication Token Issue**
The API calls are failing silently due to invalid token.

**Check in Browser DevTools:**
1. Open DevTools (`F12`)
2. Go to **Network** tab
3. Reload the page
4. Look for the request to `/manager/metrics`
5. Check the **Status Code**:
   - `200 OK` → Good, data returned
   - `401 Unauthorized` → Token expired, need to re-login
   - `500 Internal Server Error` → Backend error

**Solution if token expired:**
1. Click "Logout" in the navbar
2. Log in again as manager
3. Refresh the dashboard

### 5. **CORS or Network Issues**
API calls are being blocked.

**Check in Browser DevTools Console for errors like:**
```
CORS policy: No 'Access-Control-Allow-Origin' header
Failed to fetch
Network Error
```

**Solution:**
Check backend CORS configuration in `app/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Quick Diagnostic Steps

### Step 1: Check Browser Console
```
F12 → Console tab
```
Look for:
- `Metrics data received: {...}` 
- Any error messages in red

### Step 2: Check Network Tab
```
F12 → Network tab → Reload page
```
Find the request to `manager/metrics`:
- Status should be `200`
- Response should have data

### Step 3: Check Backend Logs
In the terminal where backend is running, look for:
- Incoming request logs
- Any error messages

### Step 4: Test API Directly
Open new browser tab and visit:
```
http://localhost:8000/docs
```
Try the `/manager/metrics` endpoint with your token.

## Expected Dashboard After Seeding Data

Once you seed the database, the dashboard should show:
- **Total Tickets**: 20
- **Active Agents**: 3
- **Tickets by Status**: Distribution across Open, In Progress, Resolved, etc.
- **Escalated Tickets**: List of escalated tickets
- **AI Response Accuracy**: Calculated percentage

## Still Showing Zeros After Seeding?

If you seeded the database but still see zeros:

1. **Check if the seed script succeeded:**
   - Look for "✅ Database seeded successfully!" message
   - Check for any error messages

2. **Verify data in database:**
   ```python
   # Run this in Python to check
   from app.db.database import get_db
   from app.models.sql_models import SupportTicket
   from sqlalchemy import select
   
   async def check_data():
       async for db in get_db():
           result = await db.execute(select(SupportTicket))
           tickets = result.scalars().all()
           print(f"Found {len(tickets)} tickets in database")
           break
   
   import asyncio
   asyncio.run(check_data())
   ```

3. **Check if backend is querying correctly:**
   - Add print statements in backend `/manager/metrics` endpoint
   - Check backend terminal for logs

4. **Hard refresh the frontend:**
   - Press `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)
   - Clear browser cache
   - Try incognito/private window

## Summary

**Most likely cause**: Your database is empty, which is why everything shows 0.

**Solution**: 
1. Create and run the `seed_test_data.py` script above
2. Refresh the manager dashboard
3. You should now see populated data!

If the issue persists, check the browser console logs to see what data the API is actually returning.
