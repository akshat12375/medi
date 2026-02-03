#!/usr/bin/env python3
"""
Quick script to generate a password hash for manual MongoDB insertion.
Run: python generate_password_hash.py
"""

from werkzeug.security import generate_password_hash

password = "Admin@123"
hashed = generate_password_hash(password)

print("="*60)
print("Password Hash Generator")
print("="*60)
print(f"Password: {password}")
print(f"Hash:     {hashed}")
print("="*60)
print("\nYou can use this hash in MongoDB directly:")
print(f'db.users.updateOne({{email: "admin@mediresq.in"}}, {{$set: {{hashed_password: "{hashed}"}}}})')
print("="*60)
