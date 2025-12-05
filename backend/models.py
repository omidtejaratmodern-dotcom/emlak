from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
import uuid

# User Models
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None
    whatsapp_phone: Optional[str] = None  # شماره واتساپ
    role: str = "user"  # user, agent, agency, admin
    language: str = "fa"  # fa, en, de

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    agency_id: Optional[str] = None
    avatar: Optional[str] = None
    is_active: bool = True

# Agency Models
class AgencyBase(BaseModel):
    name: str
    description: Optional[str] = None
    logo: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    website: Optional[str] = None

class AgencyCreate(AgencyBase):
    pass

class Agency(AgencyBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str
    total_properties: int = 0
    total_agents: int = 0

# Property Models
class PropertyBase(BaseModel):
    title: str
    description: str
    property_type: str  # apartment, villa, house, office, etc.
    listing_type: str  # sale, rent
    price: float
    currency: str = "تومان"
    area: float  # square meters
    bedrooms: int
    bathrooms: int
    parking: int = 0
    floor: Optional[int] = None
    year_built: Optional[int] = None
    address: str
    city: str
    state: Optional[str] = None
    country: str = "ایران"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    amenities: List[str] = []
    video_url: Optional[str] = None
    status: str = "pending"  # pending, published, sold, rented
    featured: bool = False
    extra_fields: dict = {}  # برای ذخیره فیلدهای داینامیک

class PropertyCreate(PropertyBase):
    pass

class Property(PropertyBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    agent_id: str
    agency_id: Optional[str] = None
    images: List[str] = []
    images_360: List[str] = []  # تصاویر 360 درجه
    views: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Property Image Model
class PropertyImage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    property_id: str
    url: str
    is_primary: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Lead/Contact Models
class LeadBase(BaseModel):
    property_id: str
    name: str
    email: Optional[EmailStr] = None  # اختیاری شد
    phone: str
    message: str
    viewing_date: Optional[str] = None  # تاریخ بازدید (YYYY-MM-DD)
    viewing_time: Optional[str] = None  # ساعت بازدید (HH:MM)
    lead_type: str = "inquiry"  # inquiry, viewing_request, offer

class LeadCreate(LeadBase):
    pass

class Lead(LeadBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    status: str = "new"  # new, contacted, closed
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Message Models
class MessageBase(BaseModel):
    receiver_id: str
    subject: Optional[str] = None
    content: str

class MessageCreate(MessageBase):
    pass

class Message(MessageBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Favorite Models
class Favorite(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    property_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Saved Search Models
class SavedSearchBase(BaseModel):
    name: str
    filters: dict
    notify: bool = True

class SavedSearchCreate(SavedSearchBase):
    pass

class SavedSearch(SavedSearchBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Review Models
class ReviewBase(BaseModel):
    rating: int  # 1-5
    comment: str

class ReviewCreate(ReviewBase):
    property_id: Optional[str] = None
    agent_id: Optional[str] = None
    agency_id: Optional[str] = None

class Review(ReviewBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    property_id: Optional[str] = None
    agent_id: Optional[str] = None
    agency_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Blog Models
class BlogPostBase(BaseModel):
    title: str
    content: str
    excerpt: Optional[str] = None
    featured_image: Optional[str] = None
    tags: List[str] = []
    published: bool = False

class BlogPostCreate(BlogPostBase):
    pass

class BlogPost(BlogPostBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    author_id: str
    views: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# Search Field Models (for dynamic search fields management)
class SearchFieldOption(BaseModel):
    label: str
    value: str

class SearchFieldBase(BaseModel):
    name_fa: str  # نام فارسی
    name_en: str  # نام انگلیسی (برای key)
    field_type: str  # text, number, select, checkbox, range
    options: List[SearchFieldOption] = []  # برای select
    is_active: bool = True
    order: int = 0
    use_in: str = "both"  # search, form, both - مشخص می‌کند فیلد در کجا نمایش داده شود

class SearchFieldCreate(SearchFieldBase):
    pass

class SearchField(SearchFieldBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# SMS Settings Models (for KaveNegar and Twilio configuration)
class SMSSettingsBase(BaseModel):
    sms_provider: str = "kavenegar"  # kavenegar, twilio
    sms_enabled: bool = False
    test_phone_number: Optional[str] = None  # برای تست
    
    # KaveNegar Settings
    kavenegar_api_key: Optional[str] = None
    kavenegar_sender_line: Optional[str] = None
    
    # Twilio Settings
    twilio_account_sid: Optional[str] = None
    twilio_auth_token: Optional[str] = None
    twilio_from_number: Optional[str] = None  # شماره ارسال‌کننده Twilio

class SMSSettingsCreate(SMSSettingsBase):
    pass

class SMSSettingsUpdate(SMSSettingsBase):
    pass

class SMSSettings(SMSSettingsBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_test_at: Optional[datetime] = None
    last_test_status: Optional[str] = None  # success, failed


# Map Settings Models (for Map configuration)
class MapSettingsBase(BaseModel):
    default_map: str = "openstreetmap"  # openstreetmap, neshan
    neshan_enabled: bool = False
    neshan_api_key: Optional[str] = None
    default_center_lat: float = 35.6892  # تهران
    default_center_lng: float = 51.3890
    default_zoom: int = 13

class MapSettingsCreate(MapSettingsBase):
    pass

class MapSettingsUpdate(MapSettingsBase):
    pass

class MapSettings(MapSettingsBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# Email Settings Models (for SMTP configuration)
class EmailSettingsBase(BaseModel):
    email_enabled: bool = False
    smtp_host: Optional[str] = None  # مثال: smtp.gmail.com
    smtp_port: int = 587  # پورت پیش‌فرض TLS
    smtp_username: Optional[str] = None  # ایمیل ارسال‌کننده
    smtp_password: Optional[str] = None  # رمز عبور یا App Password
    smtp_from_email: Optional[str] = None  # ایمیل فرستنده (نمایشی)
    smtp_from_name: Optional[str] = None  # نام فرستنده
    use_tls: bool = True  # استفاده از TLS
    test_email: Optional[str] = None  # ایمیل برای تست

class EmailSettingsCreate(EmailSettingsBase):
    pass

class EmailSettingsUpdate(EmailSettingsBase):
    pass

class EmailSettings(EmailSettingsBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_test_at: Optional[datetime] = None
    last_test_status: Optional[str] = None  # success, failed


# Auth Response Models
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class LoginRequest(BaseModel):
    username: str
    password: str
