import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from auth import get_password_hash
from datetime import datetime
import uuid

load_dotenv()

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_database():
    print("🌱 Starting database seeding...")
    
    # Clear existing data
    await db.users.delete_many({})
    await db.agencies.delete_many({})
    await db.properties.delete_many({})
    print("✅ Cleared existing data")
    
    # Create seed users
    users = [
        {
            "id": str(uuid.uuid4()),
            "username": "sadeghi85545",
            "email": "admin@emlak-alphabet.com",
            "password": get_password_hash("09196479967"),
            "full_name": "مدیر سیستم",
            "phone": "09196479967",
            "role": "admin",
            "language": "fa",
            "is_active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "username": "Ali_Tufan",
            "email": "agent@emlak-alphabet.com",
            "password": get_password_hash("09196479967"),
            "full_name": "علی توفان",
            "phone": "09196479967",
            "role": "agent",
            "language": "fa",
            "is_active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "username": "agency",
            "email": "agency@emlak-alphabet.com",
            "password": get_password_hash("09196479967"),
            "full_name": "آژانس املاک",
            "phone": "09196479967",
            "role": "agency",
            "language": "fa",
            "is_active": True,
            "created_at": datetime.utcnow()
        }
    ]
    
    result = await db.users.insert_many(users)
    print(f"✅ Created {len(result.inserted_ids)} seed users")
    print(f"   - Admin: sadeghi85545 / 09196479967")
    print(f"   - Agent: Ali_Tufan / 09196479967")
    print(f"   - Agency: agency / 09196479967")
    
    # Create sample agency
    agency_id = str(uuid.uuid4())
    agency = {
        "id": agency_id,
        "name": "آژانس املاک هومز",
        "description": "بهترین آژانس املاک در شهر",
        "phone": "021-12345678",
        "email": "info@emlak-alphabet.com",
        "address": "تهران، خیابان ولیعصر",
        "owner_id": users[2]["id"],
        "total_properties": 0,
        "total_agents": 1,
        "created_at": datetime.utcnow()
    }
    await db.agencies.insert_one(agency)
    print(f"✅ Created sample agency")
    
    # Update agent with agency_id
    await db.users.update_one(
        {"id": users[1]["id"]},
        {"$set": {"agency_id": agency_id}}
    )
    
    print("\n🎉 Database seeding completed!")
    print("\nLogin credentials:")
    print("==================")
    print("Admin:  sadeghi85545 / 09196479967")
    print("Agent:  Ali_Tufan / 09196479967")
    print("Agency: agency / 09196479967")

if __name__ == "__main__":
    asyncio.run(seed_database())
