"""
Quick script to create a manager account directly in the database.
"""

from app.db.database import SessionLocal
from app.services.manager_service import ManagerService

def create_manager():
    db = SessionLocal()
    try:
        manager_service = ManagerService(db)
        
        # Create manager account
        manager = manager_service.create_agent(
            firstname="Test",
            lastname="Manager",
            email="manager@test.com",
            password="secret",
            specialization="manager",
            is_active=True
        )
        
        print("✅ SUCCESS! Manager account created:")
        print(f"  ID: {manager.supportagentid}")
        print(f"  Name: {manager.firstname} {manager.lastname}")
        print(f"  Email: {manager.email}")
        print(f"  Specialization: {manager.specialization}")
        print(f"  Active: {manager.isactive}")
        print()
        print("You can now login at: POST /api/v1/auth/manager-login")
        print("Credentials: manager@test.com / secret")
        
    except Exception as e:
        print(f"❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    create_manager()
