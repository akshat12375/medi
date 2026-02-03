import pyotp
import secrets
from flask_mail import Message
from flask import current_app as app
import db
from datetime import datetime, timedelta

# For demonstration: OTP is a 6-digit code, valid for 5 mins

def generate_otp_secret():
    return pyotp.random_base32()

def send_otp_via_email(email, otp_code):
    from flask import current_app
    mail = current_app.extensions.get('mail')
    if mail:
        msg = Message('Your MediResQ OTP', recipients=[email])
        msg.body = f"Your OTP code is: {otp_code} (valid for 5 minutes)"
        mail.send(msg)
    # For development, just print OTP
    print(f"OTP for {email}: {otp_code}")

def store_otp(phone_or_email, otp_code):
    db.mongo.db.otps.insert_one({
        "key": phone_or_email,
        "otp": otp_code,
        "created_at": datetime.utcnow(),
        "expires_at": datetime.utcnow() + timedelta(minutes=5)
    })

def validate_otp(phone_or_email, otp_code):
    otp = db.mongo.db.otps.find_one({"key": phone_or_email, "otp": otp_code})
    if not otp:
        return False
    if otp["expires_at"] < datetime.utcnow():
        return False
    return True

