from flask import Blueprint, request, jsonify
from qr_utils import validate_qr_token, increment_scan_counter
import db
from otp import validate_otp
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from datetime import datetime

bp = Blueprint('emergency', __name__)

@bp.route('/api/qr/scan/<path:qr_token>', methods=['GET'])
def qr_scan(qr_token):
    # URL decode the token in case it was encoded
    from urllib.parse import unquote
    original_token = qr_token
    qr_token = unquote(qr_token)
    
    # Debug logging
    import logging
    logging.info(f"QR scan attempt - original: {original_token}, decoded: {qr_token}, length: {len(qr_token)}")
    
    # Try to find QR by direct token lookup first (faster and more reliable)
    qr = db.mongo.db.qr_codes.find_one({'token': qr_token, 'status': 'active'})
    if qr:
        logging.info(f"QR found by direct token lookup: {qr.get('_id')}")
    else:
        # Fallback to hash lookup via validate_qr_token
        from qr_utils import validate_qr_token
        qr = validate_qr_token(qr_token)
        if qr:
            logging.info(f"QR found by hash lookup: {qr.get('_id')}")
    
    if not qr:
        # Additional debugging: check if token exists at all (even if inactive)
        any_qr = db.mongo.db.qr_codes.find_one({'token': qr_token})
        if any_qr:
            logging.warning(f"QR exists but status is: {any_qr.get('status')}")
            return jsonify({"error": f"QR code exists but is {any_qr.get('status')}."}), 404
        else:
            logging.warning(f"QR not found - token: {qr_token}, checking hash...")
            from qr_utils import hash_qr_token
            qr_hash = hash_qr_token(qr_token)
            hash_qr = db.mongo.db.qr_codes.find_one({'qr_hash': qr_hash})
            if hash_qr:
                logging.warning(f"QR found by hash but status: {hash_qr.get('status')}")
            return jsonify({"error": "Invalid or expired QR code."}), 404
    
    # Increment scan counter
    increment_scan_counter(qr)
    
    # Parse location if provided
    location = None
    loc_param = request.args.get('loc')
    if loc_param:
        try:
            import json
            location = json.loads(unquote(loc_param))
        except:
            pass
    
    db.mongo.db.scan_logs.insert_one({
        "qr_id": qr["_id"],
        "scanner_ip": request.remote_addr,
        "scanner_location": location,
        "timestamp": datetime.utcnow(),
    })
    user = db.mongo.db.users.find_one({"_id": qr["user_id"]})
    if not user:
        return jsonify({"error": "User not found."}), 404
    profile = db.mongo.db.medical_profiles.find_one({"user_id": user["_id"]})
    # Only expose non-sensitive data
    data = {
        "name": user.get("name"),
        "blood_group": profile.get("blood_group", "") if profile else "",
        "allergies": profile.get("allergies", []) if profile else [],
        "emergency_contacts": list(db.mongo.db.emergency_contacts.find({"user_id": user["_id"]}, {"_id": 0}))
    }
    # Option for more data if role/OTP provided in frontend (not here)
    return jsonify({"success": True, "data": data, "doctor_bypass": True}), 200

@bp.route('/api/qr/unlock/<path:qr_token>', methods=['POST'])
def qr_unlock(qr_token):
    # URL decode the token in case it was encoded
    from urllib.parse import unquote
    qr_token = unquote(qr_token)
    
    qr = validate_qr_token(qr_token)
    if not qr:
        return jsonify({"error": "Invalid or expired QR code."}), 404
    user = db.mongo.db.users.find_one({"_id": qr["user_id"]})
    if not user:
        return jsonify({"error": "User not found."}), 404
    # First, doctor/JWT bypass check
    jwt_bypass, is_doctor = False, False
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get('role') == 'doctor':
            jwt_bypass, is_doctor = True, True
    except Exception:
        pass
    data = None
    # Patient/family path: Validate OTP if no doctor JWT
    if not jwt_bypass:
        input_otp = request.json.get('otp')
        identity = user.get('email') or user.get('phone')
        if not input_otp or not validate_otp(identity, input_otp):
            return jsonify({"error": "OTP invalid or expired."}), 401
    profile = db.mongo.db.medical_profiles.find_one({"user_id": user["_id"]})
    if not profile:
        return jsonify({"error": "Medical profile not found."}), 404
    # Expose all medical data
    data = {
        "chronic_conditions": profile.get("chronic_conditions", []),
        "current_medications": profile.get("current_medications", []),
        "critical_notes": profile.get("critical_notes", "")
    }
    db.mongo.db.scan_logs.insert_one({
        "qr_id": qr["_id"],
        "scanner_ip": request.remote_addr,
        "scanner_location": request.json.get('loc'),
        "timestamp": datetime.utcnow(),
        "unlocked": True,
        "bypass": is_doctor,
    })
    return jsonify({"success": True, "data": data}), 200

@bp.route('/api/emergency/action/<path:qr_token>', methods=['POST'])
def emergency_action(qr_token):
    # URL decode the token in case it was encoded
    from urllib.parse import unquote
    qr_token = unquote(qr_token)
    
    qr = validate_qr_token(qr_token)
    if not qr:
        return jsonify({"error": "Invalid QR code"}), 404
    
    action = request.json.get("action")
    location = request.json.get("location")
    
    # Create or update emergency event
    event = db.mongo.db.emergency_events.find_one({"qr_id": qr["_id"], "status": {"$in": ["active", "pending"]}})
    
    if action == "call_ambulance":
        update_data = {
            "ambulance_called": True,
            "location": location,
            "status": "active",
            "updated_at": datetime.utcnow()
        }
        if not event:
            update_data.update({
                "qr_id": qr["_id"],
                "created_at": datetime.utcnow()
            })
            db.mongo.db.emergency_events.insert_one(update_data)
        else:
            db.mongo.db.emergency_events.update_one({"_id": event["_id"]}, {"$set": update_data})
        return jsonify({"success": True, "message": "Ambulance notified"}), 200
    
    elif action == "notify_hospital":
        update_data = {
            "hospital_notified": True,
            "location": location,
            "status": "active",
            "updated_at": datetime.utcnow()
        }
        if not event:
            update_data.update({
                "qr_id": qr["_id"],
                "created_at": datetime.utcnow()
            })
            db.mongo.db.emergency_events.insert_one(update_data)
        else:
            db.mongo.db.emergency_events.update_one({"_id": event["_id"]}, {"$set": update_data})
        return jsonify({"success": True, "message": "Hospital notified"}), 200
    
    elif action == "notify_contacts":
        user = db.mongo.db.users.find_one({"_id": qr["user_id"]})
        contacts = list(db.mongo.db.emergency_contacts.find({"user_id": qr["user_id"]}))
        
        # Send SMS notifications to emergency contacts
        from sms_service import send_bulk_emergency_sms
        patient_name = user.get("name", "A patient") if user else "A patient"
        
        sms_results = send_bulk_emergency_sms(
            contacts=[{"name": c.get("name"), "phone": c.get("phone")} for c in contacts],
            patient_name=patient_name,
            location=location
        )
        
        # Create or update emergency event
        event = db.mongo.db.emergency_events.find_one({"qr_id": qr["_id"], "status": {"$in": ["active", "pending"]}})
        update_data = {
            "contacts_notified": True,
            "location": location,
            "status": "active",
            "updated_at": datetime.utcnow()
        }
        if not event:
            update_data.update({
                "qr_id": qr["_id"],
                "created_at": datetime.utcnow()
            })
            db.mongo.db.emergency_events.insert_one(update_data)
        else:
            db.mongo.db.emergency_events.update_one({"_id": event["_id"]}, {"$set": update_data})
        
        # Build response message with error details if any
        message = f"Emergency alerts sent to {sms_results['sent']} of {sms_results['total']} contacts"
        if sms_results.get('errors'):
            message += f". Errors: {', '.join(sms_results['errors'])}"
        elif sms_results['sent'] == 0 and sms_results['total'] > 0:
            message += ". SMS service may not be configured. Check backend logs and environment variables."
        
        return jsonify({
            "success": True,
            "message": message,
            "sms_results": {
                "sent": sms_results['sent'],
                "failed": sms_results['failed'],
                "total": sms_results['total'],
                "errors": sms_results.get('errors', []),
                "details": sms_results.get('details', [])
            },
            "contacts": [{"name": c.get("name"), "phone": c.get("phone")} for c in contacts]
        }), 200
    
    return jsonify({"error": "Invalid action"}), 400
