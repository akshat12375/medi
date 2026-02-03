from flask import Blueprint, request, jsonify
import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from rbac import require_roles
import datetime

bp = Blueprint('ambulance', __name__)

@bp.route('/api/ambulance/requests', methods=['GET'])
@jwt_required()
@require_roles('ambulance')
def get_requests():
    # Get emergency events where ambulance was called
    events = list(db.mongo.db.emergency_events.find({
        "ambulance_called": True,
        "status": {"$in": ["active", "pending"]}
    }).sort("created_at", -1).limit(50))
    
    out = []
    for event in events:
        qr = db.mongo.db.qr_codes.find_one({"_id": event["qr_id"]})
        if qr:
            user = db.mongo.db.users.find_one({"_id": qr["user_id"]})
            profile = db.mongo.db.medical_profiles.find_one({"user_id": qr["user_id"]})
            contacts = list(db.mongo.db.emergency_contacts.find({"user_id": qr["user_id"]}))
            out.append({
                "event_id": str(event["_id"]),
                "patient_name": user.get("name") if user else "Unknown",
                "patient_id": str(user["_id"]) if user else None,
                "location": event.get("location"),
                "status": event.get("status"),
                "created_at": event.get("created_at"),
                "blood_group": profile.get("blood_group") if profile else None,
                "allergies": profile.get("allergies", []) if profile else [],
                "critical_notes": profile.get("critical_notes") if profile else None,
                "emergency_contacts": [
                    {"name": c.get("name"), "phone": c.get("phone"), "relation": c.get("relation")}
                    for c in contacts
                ]
            })
    return jsonify({"success": True, "requests": out}), 200

@bp.route('/api/ambulance/request/<event_id>/status', methods=['POST'])
@jwt_required()
@require_roles('ambulance')
def update_request_status(event_id):
    data = request.get_json()
    status = data.get("status")  # "en_route", "arrived", "transporting", "completed"
    update = {
        "status": status,
        "updated_at": datetime.datetime.utcnow(),
        "ambulance_user_id": ObjectId(get_jwt_identity())
    }
    db.mongo.db.emergency_events.update_one(
        {"_id": ObjectId(event_id)},
        {"$set": update}
    )
    return jsonify({"success": True}), 200

