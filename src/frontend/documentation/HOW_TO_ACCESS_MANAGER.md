# How to Access Manager Dashboard

## Quick Access Guide

### Step 1: Create a Manager Account

Since managers cannot self-register through the frontend, you need to create a manager account through your backend. Here are the options:

#### Option A: Using Backend API Directly

If your backend has a manager creation endpoint, you can use this curl command:

```bash
# Create a manager account (replace with your actual endpoint)
curl -X POST http://localhost:8000/api/v1/managers \
  -H "Content-Type: application/json" \
  -d '{
    "firstname": "Admin",
    "lastname": "Manager",
    "email": "manager@example.com",
    "password": "Manager123!",
    "specialization": "System Administration"
  }'
```

#### Option B: Using Database Directly

If you have direct database access, you can insert a manager record:

```sql
-- Example SQL (adjust table/column names for your schema)
INSERT INTO managers (firstname, lastname, email, password_hash, is_active)
VALUES ('Admin', 'Manager', 'manager@example.com', '<hashed_password>', true);
```

#### Option C: Using Backend Admin Script

You can create a Python script in your backend to create manager accounts:

```python
# create_manager.py (run this in your backend directory)
from app.core.security import get_password_hash
from app.db.database import SessionLocal
from app.models.sql_models import Manager

def create_manager(email: str, password: str, firstname: str, lastname: str):
    db = SessionLocal()
    try:
        # Check if manager already exists
        existing = db.query(Manager).filter(Manager.email == email).first()
        if existing:
            print(f"Manager with email {email} already exists!")
            return
        
        # Create new manager
        hashed_password = get_password_hash(password)
        manager = Manager(
            firstname=firstname,
            lastname=lastname,
            email=email,
            passwordhash=hashed_password,
            isactive=True
        )
        db.add(manager)
        db.commit()
        print(f"Manager created successfully: {email}")
        print(f"You can now login with:")
        print(f"  Email: {email}")
        print(f"  Password: {password}")
    except Exception as e:
        print(f"Error creating manager: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    # Create a test manager account
    create_manager(
        email="manager@test.com",
        password="Manager123!",
        firstname="Test",
        lastname="Manager"
    )
```

Run it:
```bash
cd ../backend
python create_manager.py
```

### Step 2: Login to Frontend

1. **Start Backend** (if not running):
   ```bash
   cd ../backend
   uvicorn app.main:app --reload
   ```

2. **Start Frontend** (if not running):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Navigate to Login Page**:
   - Go to http://localhost:5173/login

4. **Select Manager Role**:
   - Choose "Manager" from the dropdown

5. **Enter Credentials**:
   ```
   Email: manager@test.com
   Password: Manager123!
   ```

6. **Click Login**:
   - You'll be redirected to `/manager/dashboard`

## Current Manager Dashboard Status

⚠️ **Note**: The Manager Dashboard is currently showing a placeholder. You'll see:
- "Manager Dashboard" heading
- "Manager dashboard implementation coming soon..." message

The actual manager dashboard pages need to be implemented. These include:
- Manager Dashboard (overview)
- Agent Management (CRUD)
- Ticket Oversight
- Performance Metrics
- AI Response Review

## Test Accounts

For testing, you can create these accounts:

### Customer Account
- Can self-register at http://localhost:5173/register
- Email: customer@test.com
- Password: Customer123!

### Agent Account
- Must be created via backend
- Email: agent@test.com
- Password: Agent123!

### Manager Account
- Must be created via backend
- Email: manager@test.com
- Password: Manager123!

## Troubleshooting

### "Invalid credentials" Error
- ✅ Verify manager account exists in database
- ✅ Check password is correct
- ✅ Ensure you selected "Manager" role in dropdown
- ✅ Check backend console for error messages

### "Unauthorized" Page
- ✅ Make sure you're logged in as a manager
- ✅ Check token is stored in localStorage
- ✅ Try logging out and logging back in

### Backend Not Responding
- ✅ Ensure backend is running on port 8000
- ✅ Check CORS is configured for http://localhost:5173
- ✅ Verify database connection is working

## Next Steps

Once you successfully login as a manager, you can help implement the manager dashboard by:

1. Creating manager-specific pages in `src/pages/manager/`
2. Adding manager routes to `App.tsx`
3. Implementing agent management features
4. Adding performance metrics
5. Creating ticket oversight interface

Would you like me to:
1. Create a simple Python script to add a manager account?
2. Implement the actual Manager Dashboard pages?
3. Show you how to test manager authentication?
