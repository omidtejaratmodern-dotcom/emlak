import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from pathlib import Path
from models import SearchField, SearchFieldOption
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def seed_search_fields():
    """Seed default search fields"""
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    # Check if fields already exist
    existing_count = await db.search_fields.count_documents({})
    if existing_count > 0:
        print(f"⚠️  {existing_count} search fields already exist. Skipping seed.")
        return
    
    # Default search fields based on current Properties.js
    default_fields = [
        {
            "name_fa": "جستجو",
            "name_en": "search",
            "field_type": "text",
            "options": [],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو
            "order": 0
        },
        {
            "name_fa": "نوع آگهی",
            "name_en": "listing_type",
            "field_type": "select",
            "options": [
                {"label": "فروش", "value": "sale"},
                {"label": "اجاره", "value": "rent"}
            ],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو (در فرم قبلاً وجود دارد)
            "order": 1
        },
        {
            "name_fa": "نوع ملک",
            "name_en": "property_type",
            "field_type": "select",
            "options": [
                {"label": "آپارتمان", "value": "apartment"},
                {"label": "ویلا", "value": "villa"},
                {"label": "خانه", "value": "house"},
                {"label": "دفتر", "value": "office"}
            ],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو (در فرم قبلاً وجود دارد)
            "order": 2
        },
        {
            "name_fa": "شهر",
            "name_en": "city",
            "field_type": "text",
            "options": [],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو (در فرم قبلاً وجود دارد)
            "order": 3
        },
        {
            "name_fa": "تعداد اتاق",
            "name_en": "bedrooms",
            "field_type": "select",
            "options": [
                {"label": "1", "value": "1"},
                {"label": "2", "value": "2"},
                {"label": "3", "value": "3"},
                {"label": "4+", "value": "4"}
            ],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو (در فرم قبلاً وجود دارد)
            "order": 4
        },
        {
            "name_fa": "محدوده قیمت",
            "name_en": "price_range",
            "field_type": "range",
            "options": [],
            "is_active": True,
            "use_in": "search",  # فقط در جستجو (در فرم قبلاً وجود دارد)
            "order": 5
        }
    ]
    
    # Insert fields
    for field_data in default_fields:
        field_obj = SearchField(**field_data)
        await db.search_fields.insert_one(field_obj.dict())
        print(f"✅ Created field: {field_data['name_fa']} ({field_data['name_en']})")
    
    print(f"\n🎉 Successfully seeded {len(default_fields)} search fields!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_search_fields())
