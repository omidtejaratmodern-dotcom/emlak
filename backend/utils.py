import re
from datetime import datetime
from typing import Optional
import os
from pathlib import Path

def slugify(text: str) -> str:
    """Convert text to URL-friendly slug"""
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    text = re.sub(r'[\s-]+', '-', text)
    return text.strip('-')

def generate_unique_slug(title: str, existing_slugs: list) -> str:
    """Generate unique slug by appending counter if needed"""
    slug = slugify(title)
    if slug not in existing_slugs:
        return slug
    
    counter = 1
    while f"{slug}-{counter}" in existing_slugs:
        counter += 1
    return f"{slug}-{counter}"

def save_uploaded_file(file, subdir: str = "general") -> str:
    """
    Save uploaded file and return the filename (not full path)
    
    Args:
        file: UploadFile object
        subdir: Subdirectory within uploads/ (e.g., 'properties', 'properties/360')
    
    Returns:
        filename: Just the filename, not the full path
    """
    import uuid
    
    # Create upload directory
    upload_dir = Path("/app/backend/uploads") / subdir
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    random_id = str(uuid.uuid4())[:8]
    file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    filename = f"{timestamp}_{random_id}.{file_extension}"
    file_path = upload_dir / filename
    
    # Save file synchronously (FastAPI will handle async)
    import shutil
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return filename

def format_currency(amount: float, currency: str = "تومان") -> str:
    """Format currency with proper separators"""
    return f"{amount:,.0f} {currency}"
