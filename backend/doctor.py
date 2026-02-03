from flask import Blueprint, request, jsonify
import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from rbac import require_roles
import datetime

bp = Blueprint('doctor', __name__)

@bp.route('/api/doctor/emergencies', methods=['GET'])
@jwt_required()
@require_roles('doctor')
def get_emergencies():
    # Get recent emergency events
    events = list(db.mongo.db.emergency_events.find({
        "status": {"$in": ["active", "pending"]}
    }).sort("created_at", -1).limit(50))
    
    out = []
    for event in events:
        qr = db.mongo.db.qr_codes.find_one({"_id": event["qr_id"]})
        if qr:
            user = db.mongo.db.users.find_one({"_id": qr["user_id"]})
            profile = db.mongo.db.medical_profiles.find_one({"user_id": qr["user_id"]})
            out.append({
                "event_id": str(event["_id"]),
                "patient_name": user.get("name") if user else "Unknown",
                "patient_id": str(user["_id"]) if user else None,
                "location": event.get("location"),
                "ambulance_called": event.get("ambulance_called", False),
                "hospital_notified": event.get("hospital_notified", False),
                "status": event.get("status"),
                "created_at": event.get("created_at"),
                "blood_group": profile.get("blood_group") if profile else None,
                "allergies": profile.get("allergies", []) if profile else []
            })
    return jsonify({"success": True, "emergencies": out}), 200

@bp.route('/api/doctor/patient/<patient_id>', methods=['GET'])
@jwt_required()
@require_roles('doctor')
def get_patient_data(patient_id):
    user = db.mongo.db.users.find_one({"_id": ObjectId(patient_id)})
    if not user:
        return jsonify({"error": "Patient not found"}), 404
    profile = db.mongo.db.medical_profiles.find_one({"user_id": user["_id"]})
    contacts = list(db.mongo.db.emergency_contacts.find({"user_id": user["_id"]}))
    return jsonify({
        "success": True,
        "patient": {
            "name": user.get("name"),
            "email": user.get("email"),
            "phone": user.get("phone"),
            "medical_profile": profile or {},
            "emergency_contacts": [
                {"name": c.get("name"), "phone": c.get("phone"), "relation": c.get("relation")}
                for c in contacts
            ]
        }
    }), 200

@bp.route('/api/doctor/emergency/<event_id>/update', methods=['POST'])
@jwt_required()
@require_roles('doctor')
def update_emergency(event_id):
    data = request.get_json()
    update = {}
    if "status" in data:
        update["status"] = data["status"]
    if "hospital_notified" in data:
        update["hospital_notified"] = data["hospital_notified"]
    update["updated_at"] = datetime.datetime.utcnow()
    db.mongo.db.emergency_events.update_one(
        {"_id": ObjectId(event_id)},
        {"$set": update}
    )
    return jsonify({"success": True}), 200

