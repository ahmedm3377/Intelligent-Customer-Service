# Quick Start Guide - Testing Manager & Agent Functions

## Prerequisites
- Backend server running on `http://localhost:8000`
- PostgreSQL database initialized
- Python environment activated

## Step 1: Start the Server

```bash
cd "D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"
uvicorn app.main:app --reload
```

Wait for:
```
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

## Step 2: Create a Manager Account

### Option A: Using Python Script

Create a file `create_manager.py`:

```python
from app.db.database import SessionLocal
from app.services.manager_service import ManagerService

db = SessionLocal()
manager_service = ManagerService(db)

manager = manager_service.create_agent(
    firstname="Admin",
    lastname="Manager",
    email="admin@example.com",
    password="Admin123!",
    specialization="manager",  # Important: This makes them a manager
    is_active=True
)

print(f"Manager created with ID: {manager.supportagentid}")
db.close()
```

Run it:
```bash
python create_manager.py
```

### Option B: Direct Database Insert (if needed)

```sql
INSERT INTO supportagent (firstname, lastname, email, password, specialization, isactive)
VALUES ('Admin', 'Manager', 'admin@example.com', '<hashed_password>', 'manager', true);
```

## Step 3: Test Manager Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/manager-login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"Admin123!\"}"
```

**Expected Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Save the token** - you'll need it for subsequent requests!

## Step 4: Create a Support Agent (as Manager)

```bash
curl -X POST http://localhost:8000/api/v1/manager/agents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN" \
  -d "{
    \"firstname\": \"John\",
    \"lastname\": \"Doe\",
    \"email\": \"john@example.com\",
    \"password\": \"Agent123!\",
    \"specialization\": \"Technical Support\",
    \"isactive\": true
  }"
```

**Expected Response:**
```json
{
  "supportagentid": 2,
  "firstname": "John",
  "lastname": "Doe",
  "email": "john@example.com",
  "specialization": "Technical Support",
  "isactive": true
}
```

## Step 5: Test Agent Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/agent-login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"john@example.com\",\"password\":\"Agent123!\"}"
```

**Save this token too!**

## Step 6: Create a Test Customer & Ticket

### Register a Customer
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"customer@example.com\",
    \"password\": \"Customer123!\",
    \"firstName\": \"Jane\",
    \"lastName\": \"Smith\"
  }"
```

### Login as Customer
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"customer@example.com\",\"password\":\"Customer123!\"}"
```

### Create a Ticket (as Customer)
```bash
curl -X POST http://localhost:8000/api/v1/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CUSTOMER_TOKEN" \
  -d "{\"issueDescription\": \"Cannot login to my account\"}"
```

## Step 7: Test Agent Functions

### Get My Tickets (as Agent)
```bash
curl -X GET http://localhost:8000/api/v1/agent/tickets \
  -H "Authorization: Bearer YOUR_AGENT_TOKEN"
```

### Take Over a Ticket
```bash
curl -X POST http://localhost:8000/api/v1/agent/tickets/1/takeover \
  -H "Authorization: Bearer YOUR_AGENT_TOKEN"
```

### Resolve a Ticket
```bash
curl -X POST http://localhost:8000/api/v1/agent/tickets/1/resolve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AGENT_TOKEN" \
  -d "{
    \"status\": \"Resolved\",
    \"resolution_notes\": \"Password reset link sent. Issue resolved.\"
  }"
```

### Get Customer History
```bash
curl -X GET http://localhost:8000/api/v1/agent/customers/1/history \
  -H "Authorization: Bearer YOUR_AGENT_TOKEN"
```

## Step 8: Test Manager Functions

### View All Tickets
```bash
curl -X GET http://localhost:8000/api/v1/manager/tickets \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

### Get Performance Metrics
```bash
curl -X GET http://localhost:8000/api/v1/manager/metrics \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

### View All Agents
```bash
curl -X GET http://localhost:8000/api/v1/manager/agents \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

### Assign Ticket to Agent
```bash
curl -X POST http://localhost:8000/api/v1/manager/tickets/1/assign/2 \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

### Get Agent Performance
```bash
curl -X GET http://localhost:8000/api/v1/manager/metrics/agent/2 \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

## Step 9: Test AI Feedback (Optional)

### Rate an AI Response (as Agent)
```bash
curl -X POST http://localhost:8000/api/v1/agent/ai-responses/1/rate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AGENT_TOKEN" \
  -d "{
    \"rating\": 4,
    \"notes\": \"Good response, minor improvements needed\"
  }"
```

## Step 10: Test Interactive API Docs

Open your browser and visit:
```
http://localhost:8000/docs
```

You'll see all endpoints with interactive testing capability!

---

## 🧪 Testing Checklist

### Manager Functions
- [ ] Create manager account
- [ ] Manager login
- [ ] Create support agent
- [ ] List all agents
- [ ] Update agent
- [ ] View all tickets
- [ ] View escalated tickets
- [ ] Assign ticket to agent
- [ ] Review AI responses
- [ ] Get performance metrics
- [ ] Get agent performance

### Agent Functions
- [ ] Agent login
- [ ] View my tickets
- [ ] Get ticket details
- [ ] Update ticket status
- [ ] Resolve ticket
- [ ] Add internal note
- [ ] Get customer history
- [ ] Take over AI ticket
- [ ] Escalate to manager
- [ ] Provide AI feedback
- [ ] Rate AI response
- [ ] View/update profile

### AI Workflow
- [ ] Customer creates ticket
- [ ] AI processes ticket (via /ai/chat)
- [ ] Ticket shows as AI-referred
- [ ] Agent takes over
- [ ] Agent provides feedback
- [ ] Manager reviews metrics

---

## 🐛 Common Issues & Solutions

### Issue: "Could not validate credentials"
**Solution**: Check that your token is valid and not expired. Re-login if needed.

### Issue: "Manager access required"
**Solution**: Ensure the agent's `specialization` field contains "manager" or "admin".

### Issue: "Agent with ID X not found"
**Solution**: Verify the agent ID exists in the database.

### Issue: 422 Unprocessable Entity
**Solution**: Check your request body matches the expected schema. Use `/docs` to see requirements.

### Issue: Server not starting
**Solution**: 
1. Check if port 8000 is available
2. Verify database connection
3. Check for syntax errors in Python files

---

## 📊 Expected Test Results

After running all tests, you should see:

1. ✅ Manager can create and manage agents
2. ✅ Manager can view all tickets and metrics
3. ✅ Agent can manage assigned tickets
4. ✅ Agent can escalate tickets
5. ✅ Agent can provide AI feedback
6. ✅ Role-based access is enforced
7. ✅ All CRUD operations work
8. ✅ Performance metrics are calculated

---

## 🎯 Next Steps After Testing

1. **If tests pass**: 
   - Document any bugs found
   - Start integration with frontend
   - Set up automated testing

2. **If tests fail**:
   - Check error messages
   - Review logs
   - Verify database schema
   - Check Python dependencies

---

## 📞 Support

If you encounter issues:
1. Check `MANAGER_AGENT_IMPLEMENTATION.md` for detailed docs
2. Review `API_REFERENCE.md` for endpoint specs
3. Look at server logs for errors
4. Verify database tables exist

---

**Happy Testing! 🚀**

Last Updated: October 18, 2025
