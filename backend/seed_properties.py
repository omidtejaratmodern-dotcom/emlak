import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from datetime import datetime
import uuid

load_dotenv()

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_properties():
    print("🏠 Adding sample properties...")
    
    # Get Ali_Tufan user ID
    agent_user = await db.users.find_one({"username": "Ali_Tufan"})
    if not agent_user:
        print("❌ Agent user not found")
        return
    
    properties = [
        {
            "id": str(uuid.uuid4()),
            "slug": "villa-modern-tehran",
            "title": "ویلای مدرن در شمال تهران",
            "description": "ویلای لوکس با طراحی مدرن در بهترین منطقه شمال تهران. دارای استخر، باغ، و چشم‌انداز عالی.",
            "property_type": "villa",
            "listing_type": "sale",
            "price": 15000000000,
            "currency": "تومان",
            "area": 450,
            "bedrooms": 4,
            "bathrooms": 3,
            "parking": 2,
            "floor": 2,
            "year_built": 2022,
            "address": "فرمانیه، خیابان فرمانیه شمالی",
            "city": "تهران",
            "state": "تهران",
            "country": "ایران",
            "latitude": 35.7915,
            "longitude": 51.4673,
            "amenities": ["استخر", "باربیکیو", "پارکینگ", "تهویه هوا", "گرمایش مرکزی", "وای‌فای"],
            "video_url": "",
            "status": "published",
            "featured": True,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800",
                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
            ],
            "views": 245,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "apartment-saadat-abad",
            "title": "آپارتمان 3 خوابه در سعادت آباد",
            "description": "آپارتمان نوساز در سعادت آباد با امکانات کامل رفاهی. نزدیک به مترو و مراکز خرید.",
            "property_type": "apartment",
            "listing_type": "sale",
            "price": 8500000000,
            "currency": "تومان",
            "area": 180,
            "bedrooms": 3,
            "bathrooms": 2,
            "parking": 1,
            "floor": 8,
            "year_built": 2021,
            "address": "سعادت آباد، خیابان 24",
            "city": "تهران",
            "state": "تهران",
            "country": "ایران",
            "latitude": 35.7575,
            "longitude": 51.3757,
            "amenities": ["آسانسور", "پارکینگ", "انباری", "بالکن", "تهویه هوا"],
            "video_url": "",
            "status": "published",
            "featured": True,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
                "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
            ],
            "views": 189,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "office-vanak",
            "title": "دفتر کار اداری در ونک",
            "description": "فضای اداری مناسب برای شرکت‌های نوپا و کسب و کارهای کوچک. دسترسی آسان به حمل و نقل عمومی.",
            "property_type": "office",
            "listing_type": "rent",
            "price": 50000000,
            "currency": "تومان",
            "area": 120,
            "bedrooms": 0,
            "bathrooms": 2,
            "parking": 2,
            "floor": 5,
            "year_built": 2020,
            "address": "ونک، خیابان ملاصدرا",
            "city": "تهران",
            "state": "تهران",
            "country": "ایران",
            "latitude": 35.7615,
            "longitude": 51.4103,
            "amenities": ["آسانسور", "پارکینگ", "اینترنت پرسرعت", "سالن کنفرانس"],
            "video_url": "",
            "status": "published",
            "featured": False,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
                "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800"
            ],
            "views": 156,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "house-isfahan",
            "title": "خانه سنتی در اصفهان",
            "description": "خانه سنتی ایرانی با معماری اصیل در قلب اصفهان. حیاط مرکزی و فضای سبز.",
            "property_type": "house",
            "listing_type": "sale",
            "price": 6000000000,
            "currency": "تومان",
            "area": 250,
            "bedrooms": 3,
            "bathrooms": 2,
            "parking": 1,
            "floor": 1,
            "year_built": 1995,
            "address": "جلفا، خیابان آرامنه",
            "city": "اصفهان",
            "state": "اصفهان",
            "country": "ایران",
            "latitude": 32.6546,
            "longitude": 51.6680,
            "amenities": ["حیاط", "باغچه", "پارکینگ", "آب انبار"],
            "video_url": "",
            "status": "published",
            "featured": True,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=800",
                "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800"
            ],
            "views": 210,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "apartment-rent-zafaraniyeh",
            "title": "آپارتمان اجاره‌ای در زعفرانیه",
            "description": "آپارتمان مبله 2 خوابه برای اجاره در یکی از بهترین نقاط زعفرانیه.",
            "property_type": "apartment",
            "listing_type": "rent",
            "price": 35000000,
            "currency": "تومان",
            "area": 140,
            "bedrooms": 2,
            "bathrooms": 2,
            "parking": 1,
            "floor": 6,
            "year_built": 2019,
            "address": "زعفرانیه، خیابان زعفرانیه شمالی",
            "city": "تهران",
            "state": "تهران",
            "country": "ایران",
            "latitude": 35.8088,
            "longitude": 51.4682,
            "amenities": ["مبله", "آسانسور", "پارکینگ", "سرایدار", "استخر مجتمع"],
            "video_url": "",
            "status": "published",
            "featured": False,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
                "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800"
            ],
            "views": 132,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "villa-mashhad",
            "title": "ویلای شیک در مشهد",
            "description": "ویلای دوبلکس با استخر اختصاصی در بهترین منطقه مشهد.",
            "property_type": "villa",
            "listing_type": "sale",
            "price": 12000000000,
            "currency": "تومان",
            "area": 400,
            "bedrooms": 5,
            "bathrooms": 4,
            "parking": 3,
            "floor": 2,
            "year_built": 2020,
            "address": "ملک آباد، بلوار ملک آباد",
            "city": "مشهد",
            "state": "خراسان رضوی",
            "country": "ایران",
            "latitude": 36.2974,
            "longitude": 59.6059,
            "amenities": ["استخر", "باغ", "باربیکیو", "گرمایش از کف", "آبنما"],
            "video_url": "",
            "status": "published",
            "featured": True,
            "agent_id": agent_user["id"],
            "agency_id": agent_user.get("agency_id"),
            "images": [
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
                "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800"
            ],
            "views": 298,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    result = await db.properties.insert_many(properties)
    print(f"✅ Added {len(result.inserted_ids)} properties")
    
    print("\n🎉 Sample properties added successfully!")

if __name__ == "__main__":
    asyncio.run(seed_properties())
