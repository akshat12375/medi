from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import (create_access_token, create_refresh_token, jwt_required, get_jwt_identity)
from models import get_roles
from rbac import require_roles
from otp import generate_otp_secret, send_otp_via_email, store_otp, validate_otp
import db
import datetime
import pyotp
import os
import secrets

bp = Blueprint('auth', __name__)

@bp.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    required_fields = ['name', 'phone', 'email', 'password', 'role']
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing fields"}), 400
    if data['role'] not in get_roles():
        return jsonify({"error": "Invalid role."}), 400
    
    # Roles that require admin approval
    restricted_roles = ['doctor', 'ambulance', 'corporate_admin', 'super_admin']
    requires_approval = data['role'] in restricted_roles
    
    # Auto-approve patient, family, bystander roles
    status = "pending" if requires_approval else "approved"
    
    hashed_pw = generate_password_hash(data['password'])
    user_doc = {
        "name": data['name'],
        "phone": data['phone'],
        "email": data['email'],
        "role": data['role'],
        "hashed_password": hashed_pw,
        "status": status,
        "created_at": datetime.datetime.utcnow(),
        "approved_at": None if requires_approval else datetime.datetime.utcnow(),
        "approved_by": None
    }
    if db.mongo.db.users.find_one({"phone": data['phone']}) or db.mongo.db.users.find_one({"email": data['email']}):
        return jsonify({"error": "Email or phone already registered."}), 409
    db.mongo.db.users.insert_one(user_doc)
    
    if requires_approval:
        return jsonify({
            "msg": "Registration submitted. Your account is pending admin approval.",
            "status": "pending",
            "requires_approval": True
        }), 201
    else:
        return jsonify({
            "msg": "Registration successful.",
            "status": "approved",
            "requires_approval": False
        }), 201

@bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    identifier = data.get('email') or data.get('phone')
    if not identifier or not data.get('password'):
        return jsonify({"error": "Missing credentials."}), 400
    q = {"$or": [{"email": identifier}, {"phone": identifier}]}
    user = db.mongo.db.users.find_one(q)
    if not user or not check_password_hash(user['hashed_password'], data['password']):
        return jsonify({"error": "Invalid credentials."}), 401
    
    # Check account status
    status = user.get('status', 'approved')
    if status == 'rejected':
        return jsonify({"error": "Your account has been rejected. Please contact support."}), 403
    if status == 'pending':
        return jsonify({
            "error": "Your account is pending admin approval. You will be notified once approved.",
            "status": "pending",
            "requires_approval": True
        }), 403
    
    access_token = create_access_token(identity=str(user['_id']), additional_claims={"role":user['role'], "status": status})
    refresh_token = create_refresh_token(identity=str(user['_id']))
    return jsonify({
        "access_token": access_token, 
        "refresh_token": refresh_token,
        "status": status
    }), 200

@bp.route('/api/otp/send', methods=['POST'])
def send_otp():
    """Initiates OTP-Based Login (via email for example)"""
    data = request.get_json()
    identity = data.get('email') or data.get('phone')
    user = db.mongo.db.users.find_one({"$or": [{"email": identity}, {"phone": identity}]})
    if not user:
        return jsonify({"error": "User not found."}), 404
    # For demo, use email if present
    otp_code = pyotp.TOTP(generate_otp_secret()).now()
    store_otp(identity, otp_code)
    if user.get('email'):
        send_otp_via_email(user['email'], otp_code)
    return jsonify({"msg": f"OTP sent to {identity}."})

@bp.route('/api/otp/verify', methods=['POST'])
def otp_verify():
    data = request.get_json()
    identity = data.get('email') or data.get('phone')
    otp = data.get('otp')
    user = db.mongo.db.users.find_one({"$or": [{"email": identity}, {"phone": identity}]})
    if not user:
        return jsonify({"error": "User not found."}), 404
    if not validate_otp(identity, otp):
        return jsonify({"error": "Invalid or expired OTP."}), 401
    
    # Check account status
    status = user.get('status', 'approved')
    if status == 'rejected':
        return jsonify({"error": "Your account has been rejected. Please contact support."}), 403
    if status == 'pending':
        return jsonify({
            "error": "Your account is pending admin approval. You will be notified once approved.",
            "status": "pending",
            "requires_approval": True
        }), 403
    
    access_token = create_access_token(identity=str(user['_id']), additional_claims={"role":user['role'], "status": status})
    refresh_token = create_refresh_token(identity=str(user['_id']))
    return jsonify({
        "access_token": access_token, 
        "refresh_token": refresh_token,
        "status": status
    }), 200
