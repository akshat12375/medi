from flask import Blueprint, request, jsonify
import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from rbac import require_roles
import datetime

bp = Blueprint('family', __name__)

# Family relationships collection structure:
# { user_id (family member), patient_id, relation, verified: bool }

@bp.route('/api/family/link', methods=['POST'])
@jwt_required()
@require_roles('family')
def link_patient():
    family_user_id = ObjectId(get_jwt_identity())
    data = request.get_json()
    patient_email = data.get('patient_email') or data.get('patient_phone')
    relation = data.get('relation', 'family')
    if not patient_email:
        return jsonify({"error": "Patient identifier required"}), 400
    patient = db.mongo.db.users.find_one({"$or": [{"email": patient_email}, {"phone": patient_email}]})
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    # Check if link already exists
    existing = db.mongo.db.family_links.find_one({
        "family_user_id": family_user_id,
        "patient_id": patient["_id"]
    })
    if existing:
        return jsonify({"error": "Already linked"}), 409
    db.mongo.db.family_links.insert_one({
        "family_user_id": family_user_id,
        "patient_id": patient["_id"],
        "relation": relation,
        "verified": False,  # Could require patient approval
        "created_at": datetime.datetime.utcnow()
    })
    return jsonify({"success": True}), 201

@bp.route('/api/family/patients', methods=['GET'])
@jwt_required()
@require_roles('family')
def get_linked_patients():
    family_user_id = ObjectId(get_jwt_identity())
    links = list(db.mongo.db.family_links.find({"family_user_id": family_user_id}))
    patient_ids = [link["patient_id"] for link in links]
    patients = list(db.mongo.db.users.find({"_id": {"$in": patient_ids}}))
    out = []
    for link in links:
        patient = next((p for p in patients if p["_id"] == link["patient_id"]), None)
        if patient:
            out.append({
                "patient_id": str(patient["_id"]),
                "name": patient.get("name"),
                "email": patient.get("email"),
                "phone": patient.get("phone"),
                "relation": link.get("relation"),
                "verified": link.get("verified", False)
            })
    return jsonify({"success": True, "patients": out}), 200

@bp.route('/api/family/emergencies/<patient_id>', methods=['GET'])
@jwt_required()
@require_roles('family')
def get_patient_emergencies(patient_id):
    family_user_id = ObjectId(get_jwt_identity())
    # Verify family link
    link = db.mongo.db.family_links.find_one({
        "family_user_id": family_user_id,
        "patient_id": ObjectId(patient_id)
    })
    if not link:
        return jsonify({"error": "Not authorized"}), 403
    # Get QR codes for patient
    qrs = list(db.mongo.db.qr_codes.find({"user_id": ObjectId(patient_id)}))
    qr_ids = [q["_id"] for q in qrs]
    # Get scan logs and emergency events
    logs = list(db.mongo.db.scan_logs.find({"qr_id": {"$in": qr_ids}}).sort("timestamp", -1).limit(50))
    events = list(db.mongo.db.emergency_events.find({"qr_id": {"$in": qr_ids}}).sort("created_at", -1).limit(50))
    return jsonify({
        "success": True,
        "scan_logs": [
            {
                "timestamp": log["timestamp"],
                "scanner_ip": log.get("scanner_ip"),
                "location": log.get("scanner_location"),
                "unlocked": log.get("unlocked", False)
            }
            for log in logs
        ],
        "emergency_events": [
            {
                "event_id": str(event["_id"]),
                "location": event.get("location"),
                "ambulance_called": event.get("ambulance_called", False),
                "hospital_notified": event.get("hospital_notified", False),
                "status": event.get("status"),
                "created_at": event.get("created_at")
            }
            for event in events
        ]
    }), 200

