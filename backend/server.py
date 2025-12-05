from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, UploadFile, File, Query, Request
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
from datetime import datetime

# Import KaveNegar for SMS functionality
try:
    from kavenegar import KavenegarAPI, APIException as KavenegarAPIException, HTTPException as KavenegarHTTPException
    KAVENEGAR_AVAILABLE = True
except ImportError:
    KAVENEGAR_AVAILABLE = False
    KavenegarAPIException = Exception
    KavenegarHTTPException = Exception

# Import Twilio for SMS functionality
try:
    from twilio.rest import Client as TwilioClient
    from twilio.base.exceptions import TwilioRestException
    TWILIO_AVAILABLE = True
except ImportError:
    TWILIO_AVAILABLE = False
    TwilioRestException = Exception

# Import SMTP for Email functionality
try:
    import aiosmtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart
    SMTP_AVAILABLE = True
except ImportError:
    SMTP_AVAILABLE = False

from models import *
from auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, require_role
)
from utils import generate_unique_slug, save_uploaded_file

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI()

# Mount static files
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Create API router
api_router = APIRouter(prefix="/api")

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"$or": [
        {"username": user_data.username},
        {"email": user_data.email}
    ]})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered"
        )
    
    # Create user
    user_dict = user_data.dict()
    user_dict["password"] = get_password_hash(user_dict["password"])
    user_obj = User(**user_dict)
    await db.users.insert_one(user_obj.dict())
    
    # Generate token
    token = create_access_token(data={
        "sub": user_obj.id,
        "username": user_obj.username,
        "role": user_obj.role
    })
    
    return Token(access_token=token, user=user_obj)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: LoginRequest):
    user = await db.users.find_one({"username": credentials.username})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled"
        )
    
    token = create_access_token(data={
        "sub": user["id"],
        "username": user["username"],
        "role": user["role"]
    })
    
    user_obj = User(**user)
    return Token(access_token=token, user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["sub"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)

# ==================== PASSWORD RESET ENDPOINTS ====================

# Temporary storage for reset codes (in production, use Redis or database)
reset_codes = {}

# Helper function to send email
async def send_email(to_email: str, subject: str, body_html: str):
    """Send email using configured SMTP settings"""
    settings = await db.email_settings.find_one({})
    
    if not settings or not settings.get("email_enabled"):
        return False, "Email service not enabled"
    
    if not settings.get("smtp_host") or not settings.get("smtp_username") or not settings.get("smtp_password"):
        return False, "SMTP settings incomplete"
    
    try:
        message = MIMEMultipart()
        message["From"] = f"{settings.get('smtp_from_name', 'Emlak Alphabet')} <{settings.get('smtp_from_email', settings['smtp_username'])}>"
        message["To"] = to_email
        message["Subject"] = subject
        
        message.attach(MIMEText(body_html, "html"))
        
        await aiosmtplib.send(
            message,
            hostname=settings["smtp_host"],
            port=settings.get("smtp_port", 587),
            username=settings["smtp_username"],
            password=settings["smtp_password"],
            use_tls=settings.get("use_tls", True)
        )
        
        return True, "Email sent successfully"
    except Exception as e:
        return False, str(e)

# Helper function to send SMS
async def send_sms(phone_number: str, message_text: str):
    """Send SMS using configured SMS provider"""
    settings = await db.sms_settings.find_one({})
    
    if not settings or not settings.get("sms_enabled"):
        return False, "SMS service not enabled"
    
    provider = settings.get("sms_provider", "kavenegar")
    
    try:
        if provider == "kavenegar":
            if not settings.get("kavenegar_api_key"):
                return False, "KaveNegar API key not configured"
            
            api = KavenegarAPI(settings["kavenegar_api_key"])
            response = api.sms_send({
                'sender': settings.get("kavenegar_sender_line", "10004346"),
                'receptor': phone_number,
                'message': message_text
            })
            return True, "SMS sent via KaveNegar"
            
        elif provider == "twilio":
            if not settings.get("twilio_account_sid") or not settings.get("twilio_auth_token"):
                return False, "Twilio credentials not configured"
            
            client = TwilioClient(settings["twilio_account_sid"], settings["twilio_auth_token"])
            message = client.messages.create(
                body=message_text,
                from_=settings["twilio_from_number"],
                to=phone_number
            )
            return True, "SMS sent via Twilio"
        else:
            return False, f"Unsupported SMS provider: {provider}"
            
    except Exception as e:
        return False, str(e)

@api_router.post("/auth/forgot-password")
async def forgot_password(request: dict):
    """Send password reset code to user email and/or phone"""
    email = request.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    
    # Find user by email
    user = await db.users.find_one({"email": email})
    if not user:
        # Security: Don't reveal that email doesn't exist
        # Return success message but don't actually send anything
        return {
            "success": True,
            "message": "If this email is registered, you will receive a reset code",
            "sent_via": []
        }
    
    # Generate 6-digit code
    import random
    code = str(random.randint(100000, 999999))
    
    # Store code with expiration (10 minutes)
    from datetime import datetime, timedelta
    reset_codes[email] = {
        "code": code,
        "expires_at": datetime.utcnow() + timedelta(minutes=10),
        "user_id": user["id"]
    }
    
    sent_via = []
    errors = []
    
    # Try to send via Email
    email_body = f"""
    <html>
        <body dir="rtl">
            <h2>بازیابی رمز عبور</h2>
            <p>سلام <strong>{user.get('full_name', user.get('username'))}</strong> عزیز،</p>
            <p>کد بازیابی رمز عبور شما:</p>
            <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
                {code}
            </div>
            <p>این کد تا <strong>10 دقیقه</strong> معتبر است.</p>
            <p style="color: red;">⚠️ این کد را با کسی به اشتراک نگذارید.</p>
            <hr>
            <p style="color: gray; font-size: 12px;">
                اگر درخواست بازیابی رمز عبور نداده‌اید، این ایمیل را نادیده بگیرید.
            </p>
        </body>
    </html>
    """
    
    email_success, email_msg = await send_email(
        to_email=email,
        subject="کد بازیابی رمز عبور - Emlak Alphabet",
        body_html=email_body
    )
    
    if email_success:
        sent_via.append("email")
    else:
        errors.append(f"Email: {email_msg}")
    
    # Try to send via SMS (if user has phone number)
    if user.get("phone"):
        sms_text = f"کد بازیابی رمز عبور شما: {code}\nاین کد تا 10 دقیقه معتبر است.\nEmlak Alphabet"
        
        sms_success, sms_msg = await send_sms(
            phone_number=user["phone"],
            message_text=sms_text
        )
        
        if sms_success:
            sent_via.append("sms")
        else:
            errors.append(f"SMS: {sms_msg}")
    
    # Log for development (remove in production)
    print(f"Password reset code for {email}: {code}")
    print(f"Sent via: {sent_via}")
    if errors:
        print(f"Errors: {errors}")
    
    if not sent_via:
        # Neither email nor SMS worked
        return {
            "success": False,
            "message": "Failed to send reset code. Please contact support.",
            "errors": errors
        }
    
    return {
        "success": True,
        "message": f"Reset code sent successfully via {' and '.join(sent_via)}",
        "sent_via": sent_via
    }

@api_router.post("/auth/reset-password")
async def reset_password(request: dict):
    """Reset password using code"""
    email = request.get("email")
    code = request.get("code")
    new_password = request.get("new_password")
    
    if not email or not code or not new_password:
        raise HTTPException(status_code=400, detail="Email, code, and new password are required")
    
    if len(new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    # Check if code exists and is valid
    if email not in reset_codes:
        raise HTTPException(status_code=400, detail="Invalid or expired reset code")
    
    stored_data = reset_codes[email]
    
    # Check expiration
    from datetime import datetime
    if datetime.utcnow() > stored_data["expires_at"]:
        del reset_codes[email]
        raise HTTPException(status_code=400, detail="Reset code has expired")
    
    # Check code match
    if stored_data["code"] != code:
        raise HTTPException(status_code=400, detail="Invalid reset code")
    
    # Update password
    hashed_password = get_password_hash(new_password)
    await db.users.update_one(
        {"id": stored_data["user_id"]},
        {"$set": {"password": hashed_password}}
    )
    
    # Remove used code
    del reset_codes[email]
    
    return {"message": "Password reset successful"}

# ==================== PROPERTY ENDPOINTS ====================

@api_router.get("/properties")
async def get_properties(
    request: Request,
    skip: int = 0,
    limit: int = 20,
    listing_type: Optional[str] = None,
    property_type: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    price_range_min: Optional[float] = None,
    price_range_max: Optional[float] = None,
    bedrooms: Optional[int] = None,
    city: Optional[str] = None,
    featured: Optional[bool] = None,
    search: Optional[str] = None,
    status: str = "published"
):
    # Handle status filter - 'all' means no status filter
    query = {}
    if status and status.lower() != "all":
        query["status"] = status
    
    # Standard fields
    if listing_type:
        query["listing_type"] = listing_type
    if property_type:
        query["property_type"] = property_type
    if min_price or price_range_min:
        query["price"] = {"$gte": min_price or price_range_min}
    if max_price or price_range_max:
        query.setdefault("price", {})["$lte"] = max_price or price_range_max
    if bedrooms:
        query["bedrooms"] = bedrooms
    if city:
        query["city"] = {"$regex": city, "$options": "i"}
    if featured is not None:
        query["featured"] = featured
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"address": {"$regex": search, "$options": "i"}}
        ]
    
    # Handle dynamic extra fields from query params
    known_params = {'skip', 'limit', 'listing_type', 'property_type', 'min_price', 'max_price', 
                    'price_range_min', 'price_range_max', 'bedrooms', 'city', 'featured', 'search', 'status'}
    
    query_params = dict(request.query_params)
    for key, value in query_params.items():
        if key not in known_params and value:
            # Check if it's a range field (ends with _min or _max)
            if key.endswith('_min'):
                field_name = key[:-4]  # Remove '_min'
                query[f"extra_fields.{field_name}"] = {"$gte": float(value) if value.replace('.', '').isdigit() else value}
            elif key.endswith('_max'):
                field_name = key[:-4]  # Remove '_max'
                query.setdefault(f"extra_fields.{field_name}", {})["$lte"] = float(value) if value.replace('.', '').isdigit() else value
            else:
                # For boolean-like values
                if value.lower() in ['true', 'false']:
                    query[f"extra_fields.{key}"] = value.lower() == 'true'
                else:
                    query[f"extra_fields.{key}"] = value
    
    properties = await db.properties.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.properties.count_documents(query)
    
    return {
        "properties": [Property(**prop) for prop in properties],
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.get("/properties/{property_id}", response_model=Property)
async def get_property(property_id: str):
    property_data = await db.properties.find_one({"id": property_id})
    if not property_data:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Increment views
    await db.properties.update_one(
        {"id": property_id},
        {"$inc": {"views": 1}}
    )
    property_data["views"] += 1
    
    return Property(**property_data)

@api_router.post("/properties", response_model=Property)
async def create_property(
    property_data: PropertyCreate,
    current_user: dict = Depends(require_role(["agent", "agency", "admin"]))
):
    # Generate unique slug
    existing_properties = await db.properties.find({}, {"slug": 1}).to_list(1000)
    existing_slugs = [p.get("slug", "") for p in existing_properties]
    slug = generate_unique_slug(property_data.title, existing_slugs)
    
    # Get user details
    user = await db.users.find_one({"id": current_user["sub"]})
    
    property_dict = property_data.dict()
    property_dict["slug"] = slug
    property_dict["agent_id"] = current_user["sub"]
    property_dict["agency_id"] = user.get("agency_id")
    # Set status to published by default so properties appear immediately
    if "status" not in property_dict or property_dict["status"] == "pending":
        property_dict["status"] = "published"
    
    property_obj = Property(**property_dict)
    await db.properties.insert_one(property_obj.dict())
    
    return property_obj


# ==================== PROPERTY IMAGE UPLOAD ENDPOINTS ====================

@api_router.post("/properties/upload-images")
async def upload_property_images(
    files: List[UploadFile] = File(...),
    current_user: dict = Depends(get_current_user)
):
    """
    Upload multiple images for a property
    Returns list of uploaded file URLs
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    # Validate file types
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    uploaded_urls = []
    
    for file in files:
        # Check file type
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: {file.content_type}. Allowed: jpeg, jpg, png, webp"
            )
        
        # Check file size (max 10MB)
        file_content = await file.read()
        if len(file_content) > 10 * 1024 * 1024:  # 10MB
            raise HTTPException(status_code=400, detail=f"File {file.filename} too large (max 10MB)")
        
        # Reset file pointer
        await file.seek(0)
        
        # Save file
        file_path = save_uploaded_file(file, "properties")
        uploaded_urls.append(f"/uploads/properties/{file_path}")
    
    return {
        "success": True,
        "uploaded_count": len(uploaded_urls),
        "urls": uploaded_urls
    }

@api_router.post("/properties/upload-360-images")
async def upload_360_images(
    files: List[UploadFile] = File(...),
    current_user: dict = Depends(get_current_user)
):
    """
    Upload 360-degree panorama images for a property
    Returns list of uploaded file URLs
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    allowed_types = ["image/jpeg", "image/jpg", "image/png"]
    uploaded_urls = []
    
    for file in files:
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type for 360 image: {file.content_type}"
            )
        
        # Check file size (max 15MB for 360 images)
        file_content = await file.read()
        if len(file_content) > 15 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File {file.filename} too large (max 15MB)")
        
        await file.seek(0)
        
        # Save to separate folder for 360 images
        file_path = save_uploaded_file(file, "properties/360")
        uploaded_urls.append(f"/uploads/properties/360/{file_path}")
    
    return {
        "success": True,
        "uploaded_count": len(uploaded_urls),
        "urls": uploaded_urls
    }

@api_router.delete("/properties/delete-image")
async def delete_property_image(
    image_url: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete an uploaded property image"""
    try:
        # Extract file path from URL
        if image_url.startswith("/uploads/"):
            file_path = ROOT_DIR / image_url.replace("/uploads/", "uploads/")
            
            if file_path.exists():
                file_path.unlink()
                return {"success": True, "message": "Image deleted successfully"}
            else:
                raise HTTPException(status_code=404, detail="Image not found")
        else:
            raise HTTPException(status_code=400, detail="Invalid image URL")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete image: {str(e)}")


    # Update agency property count
    if property_obj.agency_id:
        await db.agencies.update_one(
            {"id": property_obj.agency_id},
            {"$inc": {"total_properties": 1}}
        )
    
    return property_obj

@api_router.put("/properties/{property_id}", response_model=Property)
async def update_property(
    property_id: str,
    property_data: PropertyCreate,
    current_user: dict = Depends(require_role(["agent", "agency", "admin"]))
):
    existing_property = await db.properties.find_one({"id": property_id})
    if not existing_property:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Check ownership
    if current_user["role"] != "admin" and existing_property["agent_id"] != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized to update this property")
    
    property_dict = property_data.dict()
    property_dict["updated_at"] = datetime.utcnow()
    
    await db.properties.update_one(
        {"id": property_id},
        {"$set": property_dict}
    )
    
    updated_property = await db.properties.find_one({"id": property_id})
    return Property(**updated_property)

@api_router.delete("/properties/{property_id}")
async def delete_property(
    property_id: str,
    current_user: dict = Depends(require_role(["agent", "agency", "admin"]))
):
    existing_property = await db.properties.find_one({"id": property_id})
    if not existing_property:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Check ownership
    if current_user["role"] != "admin" and existing_property["agent_id"] != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this property")
    
    await db.properties.delete_one({"id": property_id})
    
    # Update agency property count
    if existing_property.get("agency_id"):
        await db.agencies.update_one(
            {"id": existing_property["agency_id"]},
            {"$inc": {"total_properties": -1}}
        )
    
    return {"message": "Property deleted successfully"}

@api_router.post("/properties/{property_id}/upload-image")
async def upload_property_image(
    property_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(require_role(["agent", "agency", "admin"]))
):
    property_data = await db.properties.find_one({"id": property_id})
    if not property_data:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Check ownership
    if current_user["role"] != "admin" and property_data["agent_id"] != current_user["sub"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Save file
    file_path = await save_uploaded_file(file)
    
    # Add to property images
    await db.properties.update_one(
        {"id": property_id},
        {"$push": {"images": file_path}}
    )
    
    return {"url": file_path}

# ==================== AGENCY ENDPOINTS ====================

@api_router.get("/agencies")
async def get_agencies(skip: int = 0, limit: int = 20):
    agencies = await db.agencies.find().skip(skip).limit(limit).to_list(limit)
    total = await db.agencies.count_documents({})
    return {
        "agencies": [Agency(**agency) for agency in agencies],
        "total": total
    }

@api_router.get("/agencies/{agency_id}", response_model=Agency)
async def get_agency(agency_id: str):
    agency = await db.agencies.find_one({"id": agency_id})
    if not agency:
        raise HTTPException(status_code=404, detail="Agency not found")
    return Agency(**agency)

@api_router.post("/agencies", response_model=Agency)
async def create_agency(
    agency_data: AgencyCreate,
    current_user: dict = Depends(require_role(["admin"]))
):
    agency_dict = agency_data.dict()
    agency_dict["owner_id"] = current_user["sub"]
    agency_obj = Agency(**agency_dict)
    await db.agencies.insert_one(agency_obj.dict())
    return agency_obj

# ==================== AGENT ENDPOINTS ====================

@api_router.get("/agents")
async def get_agents(skip: int = 0, limit: int = 20, agency_id: Optional[str] = None):
    query = {"role": "agent"}
    if agency_id:
        query["agency_id"] = agency_id
    
    agents = await db.users.find(query).skip(skip).limit(limit).to_list(limit)
    total = await db.users.count_documents(query)
    
    return {
        "agents": [User(**agent) for agent in agents],
        "total": total
    }

# ==================== LEAD ENDPOINTS ====================

@api_router.post("/leads", response_model=Lead)
async def create_lead(lead_data: LeadCreate):
    lead_obj = Lead(**lead_data.dict())
    await db.leads.insert_one(lead_obj.dict())
    return lead_obj

@api_router.get("/leads")
async def get_leads(
    skip: int = 0,
    limit: int = 20,
    current_user: dict = Depends(require_role(["agent", "agency", "admin"]))
):
    # Get user's properties to filter leads
    user_properties = await db.properties.find({"agent_id": current_user["sub"]}).to_list(1000)
    property_ids = [p["id"] for p in user_properties]
    
    query = {"property_id": {"$in": property_ids}}
    if current_user["role"] == "admin":
        query = {}  # Admin sees all leads
    
    leads = await db.leads.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.leads.count_documents(query)
    
    return {
        "leads": [Lead(**lead) for lead in leads],
        "total": total
    }

# ==================== MESSAGE ENDPOINTS ====================

@api_router.post("/messages", response_model=Message)
async def create_message(
    message_data: MessageCreate,
    current_user: dict = Depends(get_current_user)
):
    message_dict = message_data.dict()
    message_dict["sender_id"] = current_user["sub"]
    message_obj = Message(**message_dict)
    await db.messages.insert_one(message_obj.dict())
    return message_obj

@api_router.get("/messages")
async def get_messages(
    skip: int = 0,
    limit: int = 20,
    current_user: dict = Depends(get_current_user)
):
    query = {"$or": [
        {"sender_id": current_user["sub"]},
        {"receiver_id": current_user["sub"]}
    ]}
    
    messages = await db.messages.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.messages.count_documents(query)
    
    return {
        "messages": [Message(**msg) for msg in messages],
        "total": total
    }

@api_router.put("/messages/{message_id}/read")
async def mark_message_read(
    message_id: str,
    current_user: dict = Depends(get_current_user)
):
    await db.messages.update_one(
        {"id": message_id, "receiver_id": current_user["sub"]},
        {"$set": {"is_read": True}}
    )
    return {"message": "Message marked as read"}

# ==================== FAVORITE ENDPOINTS ====================

@api_router.post("/favorites")
async def add_favorite(
    property_id: str,
    current_user: dict = Depends(get_current_user)
):
    # Check if already favorited
    existing = await db.favorites.find_one({
        "user_id": current_user["sub"],
        "property_id": property_id
    })
    if existing:
        raise HTTPException(status_code=400, detail="Already in favorites")
    
    favorite_obj = Favorite(user_id=current_user["sub"], property_id=property_id)
    await db.favorites.insert_one(favorite_obj.dict())
    return favorite_obj

@api_router.delete("/favorites/{property_id}")
async def remove_favorite(
    property_id: str,
    current_user: dict = Depends(get_current_user)
):
    await db.favorites.delete_one({
        "user_id": current_user["sub"],
        "property_id": property_id
    })
    return {"message": "Removed from favorites"}

@api_router.get("/favorites")
async def get_favorites(
    skip: int = 0,
    limit: int = 20,
    current_user: dict = Depends(get_current_user)
):
    favorites = await db.favorites.find({"user_id": current_user["sub"]}).skip(skip).limit(limit).to_list(limit)
    
    # Get property details
    property_ids = [f["property_id"] for f in favorites]
    properties = await db.properties.find({"id": {"$in": property_ids}}).to_list(len(property_ids))
    
    return {
        "properties": [Property(**prop) for prop in properties],
        "total": len(favorites)
    }

# ==================== SAVED SEARCH ENDPOINTS ====================

@api_router.post("/saved-searches", response_model=SavedSearch)
async def create_saved_search(
    search_data: SavedSearchCreate,
    current_user: dict = Depends(get_current_user)
):
    search_dict = search_data.dict()
    search_dict["user_id"] = current_user["sub"]
    search_obj = SavedSearch(**search_dict)
    await db.saved_searches.insert_one(search_obj.dict())
    return search_obj

@api_router.get("/saved-searches")
async def get_saved_searches(
    current_user: dict = Depends(get_current_user)
):
    searches = await db.saved_searches.find({"user_id": current_user["sub"]}).to_list(100)
    return [SavedSearch(**search) for search in searches]

@api_router.delete("/saved-searches/{search_id}")
async def delete_saved_search(
    search_id: str,
    current_user: dict = Depends(get_current_user)
):
    search = await db.saved_searches.find_one({"id": search_id, "user_id": current_user["sub"]})
    if not search:
        raise HTTPException(status_code=404, detail="Saved search not found")
    
    await db.saved_searches.delete_one({"id": search_id, "user_id": current_user["sub"]})
    return {"message": "Saved search deleted successfully"}




# ==================== ADMIN PROPERTIES MANAGEMENT ====================

@api_router.get("/admin/properties")
async def get_all_properties_admin(
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 50,
    status: Optional[str] = None,
    property_type: Optional[str] = None,
    listing_type: Optional[str] = None,
    search: Optional[str] = None
):
    """Get all properties from all users (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Build query
    query = {}
    if status:
        query["status"] = status
    if property_type:
        query["property_type"] = property_type
    if listing_type:
        query["listing_type"] = listing_type
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"address": {"$regex": search, "$options": "i"}},
            {"city": {"$regex": search, "$options": "i"}}
        ]
    
    # Get properties
    properties = await db.properties.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.properties.count_documents(query)
    
    # Enrich with agent info
    enriched_properties = []
    for prop in properties:
        agent = await db.users.find_one({"id": prop["agent_id"]}, {"username": 1, "email": 1, "full_name": 1})
        prop_obj = Property(**prop)
        enriched_prop = prop_obj.dict()
        enriched_prop["agent_info"] = {
            "username": agent.get("username", "Unknown") if agent else "Unknown",
            "email": agent.get("email", "") if agent else "",
            "full_name": agent.get("full_name", "") if agent else ""
        }
        enriched_properties.append(enriched_prop)
    
    return {
        "properties": enriched_properties,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.put("/admin/properties/{property_id}")
async def update_property_admin(
    property_id: str,
    property_data: PropertyCreate,
    current_user: dict = Depends(get_current_user)
):
    """Update any property (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if property exists
    property_doc = await db.properties.find_one({"id": property_id})
    if not property_doc:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Update property
    property_dict = property_data.dict()
    property_dict["id"] = property_id
    property_dict["slug"] = property_doc["slug"]
    property_dict["agent_id"] = property_doc["agent_id"]
    property_dict["agency_id"] = property_doc.get("agency_id")
    property_dict["images"] = property_doc.get("images", [])
    property_dict["images_360"] = property_doc.get("images_360", [])
    property_dict["views"] = property_doc.get("views", 0)
    property_dict["created_at"] = property_doc["created_at"]
    property_dict["updated_at"] = datetime.utcnow()
    
    property_obj = Property(**property_dict)
    await db.properties.update_one({"id": property_id}, {"$set": property_obj.dict()})
    
    return property_obj

@api_router.patch("/admin/properties/{property_id}/status")
async def update_property_status_admin(
    property_id: str,
    status: str,
    current_user: dict = Depends(get_current_user)
):
    """Update property status (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Validate status
    valid_statuses = ["pending", "published", "sold", "rented"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    # Check if property exists
    property_doc = await db.properties.find_one({"id": property_id})
    if not property_doc:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Update status
    await db.properties.update_one(
        {"id": property_id},
        {"$set": {"status": status, "updated_at": datetime.utcnow()}}
    )
    
    return {"message": f"Property status updated to {status}", "property_id": property_id, "status": status}

@api_router.delete("/admin/properties/{property_id}")
async def delete_property_admin(
    property_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete any property (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if property exists
    property_doc = await db.properties.find_one({"id": property_id})
    if not property_doc:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Delete property
    await db.properties.delete_one({"id": property_id})
    
    return {"message": "Property deleted successfully", "property_id": property_id}

# ==================== ADMIN FAVORITES MANAGEMENT ====================

@api_router.get("/admin/favorites")
async def get_all_favorites_admin(
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """Get all favorites from all users (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get all favorites
    favorites = await db.favorites.find().skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.favorites.count_documents({})
    
    # Enrich with user and property info
    enriched_favorites = []
    for fav in favorites:
        user = await db.users.find_one({"id": fav["user_id"]}, {"username": 1, "email": 1})
        property_doc = await db.properties.find_one({"id": fav["property_id"]}, {"title": 1, "slug": 1})
        
        fav_dict = {
            **fav,
            "user_info": {
                "username": user.get("username", "Unknown") if user else "Unknown",
                "email": user.get("email", "") if user else ""
            },
            "property_info": {
                "title": property_doc.get("title", "Deleted Property") if property_doc else "Deleted Property",
                "slug": property_doc.get("slug", "") if property_doc else ""
            }
        }
        enriched_favorites.append(fav_dict)
    
    return {
        "favorites": enriched_favorites,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.delete("/admin/favorites/{favorite_id}")
async def delete_favorite_admin(
    favorite_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete any user's favorite (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    favorite = await db.favorites.find_one({"id": favorite_id})
    if not favorite:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    await db.favorites.delete_one({"id": favorite_id})
    return {"message": "Favorite deleted successfully"}

# ==================== ADMIN REVIEWS MANAGEMENT ====================

@api_router.get("/admin/reviews")
async def get_all_reviews_admin(
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None
):
    """Get all reviews from all users (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    query = {}
    if status:
        query["status"] = status
    
    # Get all reviews
    reviews = await db.reviews.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.reviews.count_documents(query)
    
    # Enrich with user and property info
    enriched_reviews = []
    for review in reviews:
        user = await db.users.find_one({"id": review["user_id"]}, {"username": 1, "email": 1})
        property_doc = await db.properties.find_one({"id": review["property_id"]}, {"title": 1, "slug": 1})
        
        review_dict = {
            **review,
            "user_info": {
                "username": user.get("username", "Unknown") if user else "Unknown",
                "email": user.get("email", "") if user else ""
            },
            "property_info": {
                "title": property_doc.get("title", "Deleted Property") if property_doc else "Deleted Property",
                "slug": property_doc.get("slug", "") if property_doc else ""
            }
        }
        enriched_reviews.append(review_dict)
    
    return {
        "reviews": enriched_reviews,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.patch("/admin/reviews/{review_id}/status")
async def update_review_status_admin(
    review_id: str,
    status: str,
    current_user: dict = Depends(get_current_user)
):
    """Update review status (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    valid_statuses = ["pending", "approved", "rejected"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    review = await db.reviews.find_one({"id": review_id})
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    
    await db.reviews.update_one(
        {"id": review_id},
        {"$set": {"status": status}}
    )
    
    return {"message": f"Review status updated to {status}"}

@api_router.delete("/admin/reviews/{review_id}")
async def delete_review_admin(
    review_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete any review (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    review = await db.reviews.find_one({"id": review_id})
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    
    await db.reviews.delete_one({"id": review_id})
    return {"message": "Review deleted successfully"}


# ==================== ADMIN USERS MANAGEMENT ====================

@api_router.get("/admin/users")
async def get_all_users_admin(
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
    role: Optional[str] = None,
    search: Optional[str] = None
):
    """Get all users (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    query = {}
    if role:
        query["role"] = role
    if search:
        query["$or"] = [
            {"username": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"full_name": {"$regex": search, "$options": "i"}}
        ]
    
    users = await db.users.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.users.count_documents(query)
    
    # Remove password from response
    users_list = [User(**user) for user in users]
    
    return {
        "users": users_list,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.post("/admin/users", response_model=User)
async def create_user_admin(
    user_data: UserCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new user (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if username or email already exists
    existing_user = await db.users.find_one({
        "$or": [
            {"username": user_data.username},
            {"email": user_data.email}
        ]
    })
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user
    user_dict = user_data.dict()
    user_dict["password"] = hashed_password
    
    user_obj = User(**user_dict)
    # Include the generated ID and timestamps in the dict
    user_dict_with_id = user_obj.dict()
    user_dict_with_id["password"] = hashed_password
    
    await db.users.insert_one(user_dict_with_id)
    
    return user_obj

@api_router.put("/admin/users/{user_id}", response_model=User)
async def update_user_admin(
    user_id: str,
    user_data: UserBase,
    current_user: dict = Depends(get_current_user)
):
    """Update user (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if username/email already taken by another user
    existing = await db.users.find_one({
        "$or": [
            {"username": user_data.username},
            {"email": user_data.email}
        ],
        "id": {"$ne": user_id}
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already taken")
    
    # Update user
    user_dict = user_data.dict()
    user_dict["id"] = user_id
    user_dict["password"] = user["password"]  # Keep existing password
    user_dict["created_at"] = user["created_at"]
    user_dict["avatar"] = user.get("avatar")
    user_dict["is_active"] = user.get("is_active", True)
    user_dict["agency_id"] = user.get("agency_id")
    
    user_obj = User(**user_dict)
    await db.users.update_one({"id": user_id}, {"$set": user_obj.dict()})
    
    return user_obj

@api_router.patch("/admin/users/{user_id}/status")
async def toggle_user_status_admin(
    user_id: str,
    is_active: bool,
    current_user: dict = Depends(get_current_user)
):
    """Toggle user active status (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Don't allow disabling own account
    if user_id == current_user["sub"]:
        raise HTTPException(status_code=400, detail="Cannot disable your own account")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.users.update_one({"id": user_id}, {"$set": {"is_active": is_active}})
    
    return {"message": f"User {'activated' if is_active else 'deactivated'} successfully"}

@api_router.delete("/admin/users/{user_id}")
async def delete_user_admin(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete user (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Don't allow deleting own account
    if user_id == current_user["sub"]:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Delete user
    await db.users.delete_one({"id": user_id})
    
    # Optionally: Delete user's properties, favorites, etc.
    # await db.properties.delete_many({"agent_id": user_id})
    # await db.favorites.delete_many({"user_id": user_id})
    
    return {"message": "User deleted successfully"}

@api_router.post("/admin/users/{user_id}/reset-password")
async def reset_user_password_admin(
    user_id: str,
    new_password: str,
    current_user: dict = Depends(get_current_user)
):
    """Reset user password (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Hash new password
    hashed_password = get_password_hash(new_password)
    
    await db.users.update_one({"id": user_id}, {"$set": {"password": hashed_password}})
    
    return {"message": "Password reset successfully"}

# ==================== ADMIN SMS SETTINGS

@api_router.get("/admin/saved-searches")
async def get_all_saved_searches(
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """Get all saved searches from all users (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get all saved searches with user info
    searches = await db.saved_searches.find().skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    total = await db.saved_searches.count_documents({})
    
    # Enrich with user information
    enriched_searches = []
    for search in searches:
        user = await db.users.find_one({"id": search["user_id"]}, {"username": 1, "email": 1})
        search_obj = SavedSearch(**search)
        enriched_search = search_obj.dict()
        enriched_search["user_info"] = {
            "username": user.get("username", "Unknown") if user else "Unknown",
            "email": user.get("email", "") if user else ""
        }
        enriched_searches.append(enriched_search)
    
    return {
        "searches": enriched_searches,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@api_router.put("/admin/saved-searches/{search_id}")
async def update_saved_search_admin(
    search_id: str,
    search_data: SavedSearchCreate,
    current_user: dict = Depends(get_current_user)
):
    """Update any user's saved search (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    search = await db.saved_searches.find_one({"id": search_id})
    if not search:
        raise HTTPException(status_code=404, detail="Saved search not found")
    
    search_dict = search_data.dict()
    search_dict["id"] = search_id
    search_dict["user_id"] = search["user_id"]
    search_dict["created_at"] = search["created_at"]
    
    search_obj = SavedSearch(**search_dict)
    await db.saved_searches.update_one({"id": search_id}, {"$set": search_obj.dict()})
    return search_obj

@api_router.delete("/admin/saved-searches/{search_id}")
async def delete_saved_search_admin(
    search_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete any user's saved search (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    search = await db.saved_searches.find_one({"id": search_id})
    if not search:
        raise HTTPException(status_code=404, detail="Saved search not found")
    
    await db.saved_searches.delete_one({"id": search_id})
    return {"message": "Saved search deleted successfully"}



# ==================== ADMIN SMS SETTINGS MANAGEMENT ====================

@api_router.get("/admin/sms-settings")
async def get_sms_settings(
    current_user: dict = Depends(get_current_user)
):
    """Get SMS settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get settings from database (should only be one document)
    settings = await db.sms_settings.find_one({})
    
    if not settings:
        # Return default empty settings
        return SMSSettings(
            sms_provider="kavenegar",
            sms_enabled=False
        )
    
    # Mask sensitive data for security (show only last 4 characters)
    if settings.get("kavenegar_api_key"):
        api_key = settings["kavenegar_api_key"]
        settings["kavenegar_api_key"] = "*" * (len(api_key) - 4) + api_key[-4:] if len(api_key) > 4 else "****"
    
    if settings.get("twilio_account_sid"):
        sid = settings["twilio_account_sid"]
        settings["twilio_account_sid"] = "*" * (len(sid) - 4) + sid[-4:] if len(sid) > 4 else "****"
    
    if settings.get("twilio_auth_token"):
        token = settings["twilio_auth_token"]
        settings["twilio_auth_token"] = "*" * (len(token) - 4) + token[-4:] if len(token) > 4 else "****"
    
    return SMSSettings(**settings)

@api_router.post("/admin/sms-settings", response_model=SMSSettings)
async def update_sms_settings(
    settings_data: SMSSettingsUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update SMS settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if settings exist
    existing_settings = await db.sms_settings.find_one({})
    
    settings_dict = settings_data.dict(exclude_none=True)
    settings_dict["updated_at"] = datetime.utcnow()
    
    if existing_settings:
        # Update existing settings
        settings_dict["id"] = existing_settings["id"]
        settings_dict["created_at"] = existing_settings["created_at"]
        
        # If credentials are masked (start with *), don't update them
        if settings_dict.get("kavenegar_api_key") and settings_dict["kavenegar_api_key"].startswith("*"):
            settings_dict["kavenegar_api_key"] = existing_settings.get("kavenegar_api_key")
        
        if settings_dict.get("twilio_account_sid") and settings_dict["twilio_account_sid"].startswith("*"):
            settings_dict["twilio_account_sid"] = existing_settings.get("twilio_account_sid")
        
        if settings_dict.get("twilio_auth_token") and settings_dict["twilio_auth_token"].startswith("*"):
            settings_dict["twilio_auth_token"] = existing_settings.get("twilio_auth_token")
        
        settings_obj = SMSSettings(**settings_dict)
        await db.sms_settings.update_one({"id": existing_settings["id"]}, {"$set": settings_obj.dict()})
    else:
        # Create new settings
        settings_obj = SMSSettings(**settings_dict)
        await db.sms_settings.insert_one(settings_obj.dict())
    
    # Mask sensitive data in response
    response_settings = settings_obj.dict()
    
    # Mask KaveNegar API key
    if response_settings.get("kavenegar_api_key"):
        api_key = response_settings["kavenegar_api_key"]
        response_settings["kavenegar_api_key"] = "*" * (len(api_key) - 4) + api_key[-4:] if len(api_key) > 4 else "****"
    
    # Mask Twilio credentials
    if response_settings.get("twilio_account_sid"):
        sid = response_settings["twilio_account_sid"]
        response_settings["twilio_account_sid"] = "*" * (len(sid) - 4) + sid[-4:] if len(sid) > 4 else "****"
    
    if response_settings.get("twilio_auth_token"):
        token = response_settings["twilio_auth_token"]
        response_settings["twilio_auth_token"] = "*" * (len(token) - 4) + token[-4:] if len(token) > 4 else "****"
    
    return SMSSettings(**response_settings)

@api_router.post("/admin/sms-settings/test")
async def test_sms_settings(
    current_user: dict = Depends(get_current_user)
):
    """Test SMS settings by sending a test message (admin only) - Supports both KaveNegar and Twilio"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get settings
    settings = await db.sms_settings.find_one({})
    if not settings:
        raise HTTPException(status_code=400, detail="SMS settings not configured")
    
    if not settings.get("test_phone_number"):
        raise HTTPException(status_code=400, detail="Test phone number not set")
    
    # Get provider
    provider = settings.get("sms_provider", "kavenegar")
    test_message = "تست ارسال پیامک از پلتفرم املاک - SMS Integration Test"
    
    try:
        if provider == "kavenegar":
            # KaveNegar SMS
            if not settings.get("kavenegar_api_key"):
                raise HTTPException(status_code=400, detail="KaveNegar API key not configured")
            
            if not KAVENEGAR_AVAILABLE:
                raise HTTPException(
                    status_code=500,
                    detail="KaveNegar library not installed. Run: pip install kavenegar"
                )
            
            api = KavenegarAPI(settings["kavenegar_api_key"])
            response = api.sms_send({
                'sender': settings.get("kavenegar_sender_line", "10004346"),
                'receptor': settings["test_phone_number"],
                'message': test_message
            })
            
            # Update test status
            await db.sms_settings.update_one(
                {"id": settings["id"]},
                {
                    "$set": {
                        "last_test_at": datetime.utcnow(),
                        "last_test_status": "success"
                    }
                }
            )
            
            return {
                "success": True,
                "provider": "kavenegar",
                "message": "Test SMS sent successfully via KaveNegar",
                "message_id": response[0].messageid if response else None,
                "status": response[0].status if response else None
            }
            
        elif provider == "twilio":
            # Twilio SMS
            if not settings.get("twilio_account_sid") or not settings.get("twilio_auth_token"):
                raise HTTPException(status_code=400, detail="Twilio credentials not configured")
            
            if not settings.get("twilio_from_number"):
                raise HTTPException(status_code=400, detail="Twilio from number not configured")
            
            if not TWILIO_AVAILABLE:
                raise HTTPException(
                    status_code=500,
                    detail="Twilio library not installed. Run: pip install twilio"
                )
            
            client = TwilioClient(settings["twilio_account_sid"], settings["twilio_auth_token"])
            message = client.messages.create(
                body=test_message,
                from_=settings["twilio_from_number"],
                to=settings["test_phone_number"]
            )
            
            # Update test status
            await db.sms_settings.update_one(
                {"id": settings["id"]},
                {
                    "$set": {
                        "last_test_at": datetime.utcnow(),
                        "last_test_status": "success"
                    }
                }
            )
            
            return {
                "success": True,
                "provider": "twilio",
                "message": "Test SMS sent successfully via Twilio",
                "message_sid": message.sid,
                "status": message.status
            }
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported SMS provider: {provider}")
            
    except (KavenegarAPIException, KavenegarHTTPException) as e:
        # Update test status as failed
        await db.sms_settings.update_one(
            {"id": settings["id"]},
            {
                "$set": {
                    "last_test_at": datetime.utcnow(),
                    "last_test_status": f"failed: {str(e)}"
                }
            }
        )
        raise HTTPException(status_code=400, detail=f"KaveNegar SMS test failed: {str(e)}")
    except TwilioRestException as e:
        # Update test status as failed
        await db.sms_settings.update_one(
            {"id": settings["id"]},
            {
                "$set": {
                    "last_test_at": datetime.utcnow(),
                    "last_test_status": f"failed: {str(e)}"
                }
            }
        )
        raise HTTPException(status_code=400, detail=f"Twilio SMS test failed: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


# ==================== MAP SETTINGS ENDPOINTS (ADMIN) ====================

@api_router.get("/admin/map-settings", response_model=MapSettings)
async def get_map_settings(
    current_user: dict = Depends(get_current_user)
):
    """Get map settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    settings = await db.map_settings.find_one({})
    if not settings:
        # Return default settings if none exist
        default_settings = MapSettings()
        await db.map_settings.insert_one(default_settings.dict())
        return default_settings
    
    return MapSettings(**settings)

@api_router.put("/admin/map-settings", response_model=MapSettings)
async def update_map_settings(
    settings_data: MapSettingsUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update map settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    existing = await db.map_settings.find_one({})
    
    if existing:
        # Update existing settings
        settings_dict = settings_data.dict()
        settings_dict["updated_at"] = datetime.utcnow()
        
        await db.map_settings.update_one(
            {"id": existing["id"]},
            {"$set": settings_dict}
        )
        
        updated = await db.map_settings.find_one({"id": existing["id"]})
        return MapSettings(**updated)
    else:
        # Create new settings
        new_settings = MapSettings(**settings_data.dict())
        await db.map_settings.insert_one(new_settings.dict())
        return new_settings

@api_router.get("/map-settings")
async def get_public_map_settings():
    """Get map settings (public endpoint for frontend)"""
    settings = await db.map_settings.find_one({})
    if not settings:
        # Return default settings
        return MapSettings().dict()
    
    # Don't expose API keys to public
    safe_settings = MapSettings(**settings).dict()
    if not safe_settings.get("neshan_enabled"):
        safe_settings["neshan_api_key"] = None
    
    return safe_settings


# ==================== PUBLIC SEARCH FIELDS ENDPOINT ====================

@api_router.get("/search-fields")
async def get_public_search_fields():
    """Get all active search fields (public endpoint for rendering filters)"""
    fields = await db.search_fields.find({"is_active": True}).sort("order", 1).to_list(1000)
    return [SearchField(**field) for field in fields]



# ==================== SEARCH FIELD MANAGEMENT ENDPOINTS (ADMIN ONLY) ====================

@api_router.get("/admin/search-fields")
async def get_search_fields(
    current_user: dict = Depends(get_current_user)
):
    """Get all search fields (sorted by order)"""
    # Check if user is admin
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    fields = await db.search_fields.find().sort("order", 1).to_list(1000)
    return [SearchField(**field) for field in fields]

@api_router.post("/admin/search-fields", response_model=SearchField)
async def create_search_field(
    field_data: SearchFieldCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new search field"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if name_en already exists
    existing = await db.search_fields.find_one({"name_en": field_data.name_en})
    if existing:
        raise HTTPException(status_code=400, detail="Field with this name already exists")
    
    field_dict = field_data.dict()
    field_obj = SearchField(**field_dict)
    await db.search_fields.insert_one(field_obj.dict())
    return field_obj

@api_router.put("/admin/search-fields/{field_id}", response_model=SearchField)
async def update_search_field(
    field_id: str,
    field_data: SearchFieldCreate,
    current_user: dict = Depends(get_current_user)
):
    """Update a search field"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    field = await db.search_fields.find_one({"id": field_id})
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    
    # Check if name_en already exists (excluding current field)
    existing = await db.search_fields.find_one({
        "name_en": field_data.name_en,
        "id": {"$ne": field_id}
    })
    if existing:
        raise HTTPException(status_code=400, detail="Field with this name already exists")
    
    field_dict = field_data.dict()
    field_dict["id"] = field_id
    field_dict["created_at"] = field["created_at"]
    field_dict["updated_at"] = datetime.utcnow()
    
    field_obj = SearchField(**field_dict)
    await db.search_fields.update_one({"id": field_id}, {"$set": field_obj.dict()})
    return field_obj

@api_router.delete("/admin/search-fields/{field_id}")
async def delete_search_field(
    field_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a search field"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    field = await db.search_fields.find_one({"id": field_id})
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    
    await db.search_fields.delete_one({"id": field_id})
    return {"message": "Field deleted successfully"}

@api_router.post("/admin/search-fields/reorder")
async def reorder_search_fields(
    field_ids: List[str],
    current_user: dict = Depends(get_current_user)
):
    """Reorder search fields"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Update order for each field
    for index, field_id in enumerate(field_ids):
        await db.search_fields.update_one(
            {"id": field_id},
            {"$set": {"order": index}}
        )
    
    return {"message": "Fields reordered successfully"}



# ==================== REVIEW ENDPOINTS ====================

@api_router.post("/reviews", response_model=Review)
async def create_review(
    review_data: ReviewCreate,
    current_user: dict = Depends(get_current_user)
):
    review_dict = review_data.dict()
    review_dict["user_id"] = current_user["sub"]
    review_obj = Review(**review_dict)
    await db.reviews.insert_one(review_obj.dict())
    return review_obj

@api_router.get("/reviews")
async def get_reviews(
    property_id: Optional[str] = None,
    agent_id: Optional[str] = None,
    agency_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 20
):
    query = {}
    if property_id:
        query["property_id"] = property_id
    if agent_id:
        query["agent_id"] = agent_id
    if agency_id:
        query["agency_id"] = agency_id
    
    reviews = await db.reviews.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    return [Review(**review) for review in reviews]

# ==================== BLOG ENDPOINTS ====================

@api_router.get("/blog")
async def get_blog_posts(skip: int = 0, limit: int = 10, published: bool = True):
    query = {"published": published}
    posts = await db.blog_posts.find(query).skip(skip).limit(limit).sort("created_at", -1).to_list(limit)
    return [BlogPost(**post) for post in posts]

@api_router.get("/blog/{slug}", response_model=BlogPost)
async def get_blog_post(slug: str):
    post = await db.blog_posts.find_one({"slug": slug})
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    
    # Increment views
    await db.blog_posts.update_one({"slug": slug}, {"$inc": {"views": 1}})
    post["views"] += 1
    
    return BlogPost(**post)

# ==================== DASHBOARD STATS ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["sub"]
    role = current_user["role"]
    
    if role == "admin":
        total_properties = await db.properties.count_documents({})
        total_users = await db.users.count_documents({})
        total_agencies = await db.agencies.count_documents({})
        total_leads = await db.leads.count_documents({})
        
        return {
            "total_properties": total_properties,
            "total_users": total_users,
            "total_agencies": total_agencies,
            "total_leads": total_leads
        }
    
    elif role in ["agent", "agency"]:
        total_properties = await db.properties.count_documents({"agent_id": user_id})
        published = await db.properties.count_documents({"agent_id": user_id, "status": "published"})
        pending = await db.properties.count_documents({"agent_id": user_id, "status": "pending"})
        
        # Get leads for user's properties
        user_properties = await db.properties.find({"agent_id": user_id}).to_list(1000)
        property_ids = [p["id"] for p in user_properties]
        total_leads = await db.leads.count_documents({"property_id": {"$in": property_ids}})
        
        # Get reviews
        total_reviews = await db.reviews.count_documents({"agent_id": user_id})
        
        return {
            "total_properties": total_properties,
            "published": published,
            "pending": pending,
            "total_leads": total_leads,
            "total_reviews": total_reviews
        }
    
    else:
        # Regular user stats
        total_favorites = await db.favorites.count_documents({"user_id": user_id})
        total_searches = await db.saved_searches.count_documents({"user_id": user_id})
        total_messages = await db.messages.count_documents({"receiver_id": user_id})
        
        return {
            "total_favorites": total_favorites,
            "total_searches": total_searches,
            "total_messages": total_messages
        }

# ==================== CATEGORY STATS ====================

@api_router.get("/categories/stats")
async def get_category_stats():
    pipeline = [
        {"$match": {"status": "published"}},
        {"$group": {
            "_id": "$property_type",
            "count": {"$sum": 1}
        }}
    ]
    
    results = await db.properties.aggregate(pipeline).to_list(100)
    return results


# ==================== EMAIL SETTINGS MANAGEMENT (ADMIN) ====================

@api_router.get("/admin/email-settings")
async def get_email_settings(
    current_user: dict = Depends(get_current_user)
):
    """Get email/SMTP settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    settings = await db.email_settings.find_one({})
    
    if not settings:
        # Return default empty settings
        return EmailSettings(
            email_enabled=False
        )
    
    # Mask SMTP password for security
    if settings.get("smtp_password"):
        password = settings["smtp_password"]
        settings["smtp_password"] = "*" * (len(password) - 4) + password[-4:] if len(password) > 4 else "****"
    
    return EmailSettings(**settings)

@api_router.post("/admin/email-settings", response_model=EmailSettings)
async def update_email_settings(
    settings_data: EmailSettingsUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update email/SMTP settings (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    existing_settings = await db.email_settings.find_one({})
    
    settings_dict = settings_data.dict(exclude_none=True)
    settings_dict["updated_at"] = datetime.utcnow()
    
    if existing_settings:
        # Update existing settings
        settings_dict["id"] = existing_settings["id"]
        settings_dict["created_at"] = existing_settings["created_at"]
        
        # If password is masked (starts with *), don't update it
        if settings_dict.get("smtp_password") and settings_dict["smtp_password"].startswith("*"):
            settings_dict["smtp_password"] = existing_settings.get("smtp_password")
        
        settings_obj = EmailSettings(**settings_dict)
        await db.email_settings.update_one({"id": existing_settings["id"]}, {"$set": settings_obj.dict()})
    else:
        # Create new settings
        settings_obj = EmailSettings(**settings_dict)
        await db.email_settings.insert_one(settings_obj.dict())
    
    # Mask password in response
    response_settings = settings_obj.dict()
    if response_settings.get("smtp_password"):
        password = response_settings["smtp_password"]
        response_settings["smtp_password"] = "*" * (len(password) - 4) + password[-4:] if len(password) > 4 else "****"
    
    return EmailSettings(**response_settings)

@api_router.post("/admin/email-settings/test")
async def test_email_settings(
    current_user: dict = Depends(get_current_user)
):
    """Test email settings by sending a test email (admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get settings
    settings = await db.email_settings.find_one({})
    if not settings:
        raise HTTPException(status_code=400, detail="Email settings not configured")
    
    if not settings.get("test_email"):
        raise HTTPException(status_code=400, detail="Test email address not set")
    
    if not settings.get("smtp_host") or not settings.get("smtp_username") or not settings.get("smtp_password"):
        raise HTTPException(status_code=400, detail="SMTP settings incomplete")
    
    if not SMTP_AVAILABLE:
        raise HTTPException(
            status_code=500,
            detail="SMTP library not installed. Run: pip install aiosmtplib"
        )
    
    try:
        # Create test email message
        message = MIMEMultipart()
        message["From"] = f"{settings.get('smtp_from_name', 'Emlak Alphabet')} <{settings.get('smtp_from_email', settings['smtp_username'])}>"
        message["To"] = settings["test_email"]
        message["Subject"] = "تست ارسال ایمیل - Emlak Alphabet"
        
        body = """
        <html>
            <body dir="rtl">
                <h2>تست ارسال ایمیل</h2>
                <p>این یک ایمیل تستی از سیستم <strong>Emlak Alphabet</strong> است.</p>
                <p>اگر این ایمیل را دریافت کردید، یعنی تنظیمات SMTP شما به درستی کار می‌کند.</p>
                <hr>
                <p style="color: gray; font-size: 12px;">
                    این ایمیل به صورت خودکار ارسال شده است.
                </p>
            </body>
        </html>
        """
        
        message.attach(MIMEText(body, "html"))
        
        # Send email
        await aiosmtplib.send(
            message,
            hostname=settings["smtp_host"],
            port=settings.get("smtp_port", 587),
            username=settings["smtp_username"],
            password=settings["smtp_password"],
            use_tls=settings.get("use_tls", True)
        )
        
        # Update test status
        await db.email_settings.update_one(
            {"id": settings["id"]},
            {
                "$set": {
                    "last_test_at": datetime.utcnow(),
                    "last_test_status": "success"
                }
            }
        )
        
        return {
            "success": True,
            "message": "Test email sent successfully",
            "sent_to": settings["test_email"]
        }
        
    except Exception as e:
        # Update test status as failed
        await db.email_settings.update_one(
            {"id": settings["id"]},
            {
                "$set": {
                    "last_test_at": datetime.utcnow(),
                    "last_test_status": f"failed: {str(e)}"
                }
            }
        )
        raise HTTPException(status_code=400, detail=f"Email test failed: {str(e)}")


# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
