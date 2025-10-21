"""
Create Manager Account Script
==============================
This script creates a manager account using the backend API.
Run this to create a test manager account for testing the frontend.

Usage:
    python create_manager.py

Or use curl directly:
    curl -X POST http://localhost:8000/api/v1/auth/agent-register \
      -H "Content-Type: application/json" \
      -d '{
        "firstname": "Test",
        "lastname": "Manager",
        "email": "manager@test.com",
        "password": "Manager123!",
        "specialization": "manager",
        "isactive": true
      }'
"""

import requests
import json

# API Configuration
API_BASE_URL = "http://localhost:8000/api/v1"
REGISTER_ENDPOINT = f"{API_BASE_URL}/auth/agent-register"

# Manager Account Data
MANAGER_DATA = {
    "firstname": "Test",
    "lastname": "Manager",
    "email": "manager@test.com",
    "password": "Manager123!",
    "specialization": "manager",  # Important: grants manager privileges
    "isactive": True
}

def create_manager():
    """Create a manager account via the API."""
    print("=" * 60)
    print("Creating Manager Account")
    print("=" * 60)
    print(f"\nAPI Endpoint: {REGISTER_ENDPOINT}")
    print(f"\nManager Data:")
    print(json.dumps({k: v for k, v in MANAGER_DATA.items() if k != 'password'}, indent=2))
    print(f"Password: {MANAGER_DATA['password']}")
    print("\n" + "-" * 60)
    
    try:
        response = requests.post(
            REGISTER_ENDPOINT,
            json=MANAGER_DATA,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 201:
            print("\n✅ SUCCESS! Manager account created successfully!\n")
            print("Response:")
            print(json.dumps(response.json(), indent=2))
            print("\n" + "=" * 60)
            print("LOGIN CREDENTIALS")
            print("=" * 60)
            print(f"Email:    {MANAGER_DATA['email']}")
            print(f"Password: {MANAGER_DATA['password']}")
            print(f"Role:     Manager")
            print("\nYou can now login at: http://localhost:5173/login")
            print("Select 'Manager' from the role dropdown")
            print("=" * 60)
            
        elif response.status_code == 400:
            error = response.json()
            if "already registered" in error.get("detail", "").lower():
                print("\n⚠️  Manager account already exists!")
                print("\nYou can login with:")
                print(f"Email:    {MANAGER_DATA['email']}")
                print(f"Password: {MANAGER_DATA['password']}")
            else:
                print(f"\n❌ ERROR: {error.get('detail', 'Unknown error')}")
        else:
            print(f"\n❌ ERROR: HTTP {response.status_code}")
            try:
                print(json.dumps(response.json(), indent=2))
            except:
                print(response.text)
                
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Could not connect to backend API")
        print("\nMake sure the backend server is running:")
        print("  cd ../backend")
        print("  uvicorn app.main:app --reload")
        print(f"\nThen try this script again.")
        
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")

if __name__ == "__main__":
    create_manager()
