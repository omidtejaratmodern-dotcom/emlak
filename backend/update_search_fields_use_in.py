import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def update_fields():
    """Update existing search fields to add use_in field"""
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    # Get all fields
    fields = await db.search_fields.find({}).to_list(length=None)
    
    if not fields:
        print("⚠️  No fields found. Please run seed_search_fields.py first.")
        return
    
    # Update each field
    for field in fields:
        # Set use_in based on field name
        use_in = "search"  # Default to search only
        
        # Fields that should be in both
        if field.get('name_en') in []:
            use_in = "both"
        
        # Update field
        await db.search_fields.update_one(
            {"id": field["id"]},
            {"$set": {"use_in": use_in}}
        )
        print(f"✅ Updated field: {field['name_fa']} ({field['name_en']}) -> use_in: {use_in}")
    
    print(f"\n🎉 Successfully updated {len(fields)} search fields!")
    client.close()

if __name__ == "__main__":
    asyncio.run(update_fields())
