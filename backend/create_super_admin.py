#!/usr/bin/env python3
"""
Script to create a super admin user in MongoDB.
Run this script to create the initial super admin account.
"""

import sys
import os
from datetime import datetime
from werkzeug.security import generate_password_hash
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# MongoDB connection
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/mediresq')

def create_super_admin():
    """Create a super admin user in the database."""
    try:
        # Connect to MongoDB
        print(f"🔌 Connecting to MongoDB at {MONGO_URI}...")
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        
        # Test connection
        client.server_info()
        print("✅ Connected to MongoDB successfully!")
        
        # Get database name from URI or use default
        if '/' in MONGO_URI and MONGO_URI.split('/')[-1]:
            db_name = MONGO_URI.split('/')[-1].split('?')[0]
        else:
            db_name = 'mediresq'
        
        db = client[db_name]
        
        # Super admin credentials (can be overridden via env vars)
        email = os.getenv("SUPER_ADMIN_EMAIL", "admin@mediresq.in")
        password = os.getenv("SUPER_ADMIN_PASSWORD", "Admin@123")  # Change after first login
        name = os.getenv("SUPER_ADMIN_NAME", "Super Admin")
        phone = os.getenv("SUPER_ADMIN_PHONE", "+1234567890")
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        
        # Check if super admin already exists
        existing = db.users.find_one({"email": email})
        if existing:
            print(f"❌ Super admin with email '{email}' already exists!")
            print(f"   User ID: {existing['_id']}")
            print(f"   Role: {existing.get('role', 'unknown')}")
            print(f"   Status: {existing.get('status', 'unknown')}")
            return False
        
        # Create super admin user document
        hashed_password = generate_password_hash(password)
        now = datetime.utcnow()
        
        user_doc = {
            "name": name,
            "phone": phone,
            "email": email,
            "role": "super_admin",
            "hashed_password": hashed_password,
            "status": "approved",  # Super admin is auto-approved
            "created_at": now,
            "approved_at": now,
            "approved_by": None  # Self-approved
        }
        
        # Insert into database
        result = db.users.insert_one(user_doc)
        
        print("✅ Super Admin created successfully!")
        print("\n" + "="*50)
        print("SUPER ADMIN CREDENTIALS")
        print("="*50)
        print(f"Email:    {email}")
        print(f"Password: {password}")
        print(f"User ID:  {result.inserted_id}")
        print("="*50)
        print("\n⚠️  IMPORTANT: Change the password after first login!")
        print("\nTo access the Super Admin Dashboard:")
        print(f"1. Go to: {frontend_url}/login")
        print("2. Login with the credentials above")
        print(f"3. Go to: {frontend_url}/dashboard (you should see Admin Dashboard)")
        print("\n" + "="*50)
        
        return True
        
    except Exception as e:
        print(f"❌ Error creating super admin: {str(e)}")
        print("\n💡 Troubleshooting:")
        print("1. Make sure MongoDB is running:")
        print("   - If using Docker: docker-compose up -d mongodb")
        print("   - If using local MongoDB: mongod --dbpath <your_db_path>")
        print("2. Check your MONGO_URI in backend/.env")
        print("   - Docker: mongodb://mongodb:27017/mediresq")
        print("   - Local: mongodb://localhost:27017/mediresq")
        print("3. Try running MongoDB first, then run this script again")
        return False
    finally:
        if 'client' in locals():
            client.close()

if __name__ == "__main__":
    print("🚀 Creating Super Admin User...")
    print(f"📦 Database: {MONGO_URI}\n")
    success = create_super_admin()
    sys.exit(0 if success else 1)
