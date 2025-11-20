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

async def save_uploaded_file(file, upload_dir: str = "/app/backend/uploads") -> str:
    """Save uploaded file and return the file path"""
    Path(upload_dir).mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_extension = file.filename.split('.')[-1]
    filename = f"{timestamp}_{file.filename}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    return f"/uploads/{filename}"

def format_currency(amount: float, currency: str = "تومان") -> str:
    """Format currency with proper separators"""
    return f"{amount:,.0f} {currency}"
