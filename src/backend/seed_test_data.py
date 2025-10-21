"""
Seed the database with test data for the AI Customer Service system.
This will create test customers, agents, and tickets to populate the Manager Dashboard.
"""
from datetime import datetime, timedelta
from app.db.database import SessionLocal
from app.models.sql_models import Customer, SupportAgent, SupportTicket
from app.core.security import get_password_hash


def seed_data():
    """Seed the database with test data for testing the manager dashboard"""
    
    db = SessionLocal()
    try:
        print("🌱 Starting database seeding...")
        print("-" * 50)
        
        # Create test customers
        print("\n📝 Creating test customers...")
        customers_created = 0
        for i in range(1, 6):
            # Check if customer already exists
            existing = db.query(Customer).filter(Customer.email == f"customer{i}@test.com").first()
            
            if not existing:
                customer = Customer(
                    firstName=f"Customer{i}",
                    lastName=f"Test{i}",
                    email=f"customer{i}@test.com",
                    password=get_password_hash("password123"),
                    phone=f"555-010{i}",
                    address=f"123 Test Street, Apt {i}",
                    role="customer"
                )
                db.add(customer)
                customers_created += 1
            else:
                print(f"   ⏭️  customer{i}@test.com already exists, skipping...")
        
        db.commit()
        print(f"   ✅ Created {customers_created} new customers (skipped existing ones)")
        
        # Get all customer IDs
        customers = db.query(Customer).all()
        print(f"   📊 Total customers in database: {len(customers)}")
        
        # Create test agents
        print("\n👥 Creating test agents...")
        agents_created = 0
        specializations = ["Technical Support", "Billing Support", "General Support"]
        
        for i in range(1, 4):
            # Check if agent already exists
            existing = db.query(SupportAgent).filter(SupportAgent.email == f"agent{i}@test.com").first()
            
            if not existing:
                agent = SupportAgent(
                    firstname=f"Agent{i}",
                    lastname=f"Support{i}",
                    email=f"agent{i}@test.com",
                    password=get_password_hash("password123"),
                    specialization=specializations[i-1],
                    isactive=True
                )
                db.add(agent)
                agents_created += 1
            else:
                print(f"   ⏭️  agent{i}@test.com already exists, skipping...")
        
        db.commit()
        print(f"   ✅ Created {agents_created} new agents (skipped existing ones)")
        
        # Get all agent IDs
        agents = db.query(SupportAgent).all()
        print(f"   📊 Total agents in database: {len(agents)}")
        
        if len(customers) == 0 or len(agents) == 0:
            print("\n❌ Error: Need at least 1 customer and 1 agent to create tickets")
            return
        
        # Create test tickets
        print("\n🎫 Creating test tickets...")
        statuses = ["Open", "In Progress", "Resolved", "Closed", "Escalated"]
        tickets_created = 0
        
        for i in range(1, 21):  # Create 20 test tickets
            ticket = SupportTicket(
                customerid=customers[i % len(customers)].customerID,
                supportagentid=agents[i % len(agents)].supportagentid if i % 3 != 0 else None,
                issuedescription=f"Test issue #{i}: {['Login problems', 'Billing inquiry', 'Feature request', 'Bug report', 'General question'][i % 5]}. This is a sample support ticket description.",
                status=statuses[i % len(statuses)],
                createdat=datetime.utcnow() - timedelta(days=i)
            )
            
            # Set resolved_at for resolved/closed tickets
            if ticket.status in ["Resolved", "Closed"]:
                ticket.resolvedat = datetime.utcnow() - timedelta(days=max(i-2, 0), hours=5)
            
            db.add(ticket)
            tickets_created += 1
        
        db.commit()
        print(f"   ✅ Created {tickets_created} test tickets")
        
        # Get final counts
        all_tickets = db.query(SupportTicket).all()
        
        print("\n" + "=" * 50)
        print("✅ DATABASE SEEDED SUCCESSFULLY!")
        print("=" * 50)
        
        print("\n📊 Summary:")
        print(f"   Total Customers: {len(customers)}")
        print(f"   Total Agents: {len(agents)}")
        print(f"   Total Tickets: {len(all_tickets)}")
        
        print("\n🔑 Test Accounts Created:")
        print("   Customers:")
        print("      • customer1@test.com to customer5@test.com")
        print("      • Password: password123")
        print("\n   Agents:")
        print("      • agent1@test.com (Technical Support)")
        print("      • agent2@test.com (Billing Support)")
        print("      • agent3@test.com (General Support)")
        print("      • Password: password123")
        
        print("\n🎯 Next Steps:")
        print("   1. Go to http://localhost:5173/manager/dashboard (or 5174)")
        print("   2. Refresh the page (Ctrl+R or F5)")
        print("   3. You should now see populated metrics!")
        print("\n" + "=" * 50)
        
    except Exception as e:
        print(f"\n❌ Error seeding database: {e}")
        print(f"   Error type: {type(e).__name__}")
        import traceback
        print(f"\n   Traceback:")
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    print("\n" + "=" * 50)
    print("🌱 AI Customer Service - Database Seeder")
    print("=" * 50)
    seed_data()
