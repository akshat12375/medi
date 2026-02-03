from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from rbac import require_roles
import db
import datetime

bp = Blueprint('patient', __name__)

@bp.route('/api/patient/profile', methods=['GET'])
@jwt_required()
@require_roles('patient')
def get_profile():
    user_id = ObjectId(get_jwt_identity())
    user = db.mongo.db.users.find_one({'_id': user_id})
    if not user:
        return jsonify({"error": "User not found."}), 404
    profile = db.mongo.db.medical_profiles.find_one({'user_id': user['_id']}) or {}
    user_data = {k: user[k] for k in ["_id", "name", "email", "phone", "role", "created_at"] if k in user}
    user_data['medical_profile'] = profile
    return jsonify({"success": True, "data": user_data}), 200

@bp.route('/api/patient/medical_profile', methods=['POST'])
@jwt_required()
@require_roles('patient')
def update_medical_profile():
    user_id = ObjectId(get_jwt_identity())
    data = request.get_json()
    wanted = ["blood_group", "allergies", "chronic_conditions", "current_medications", "critical_notes"]
    update = {k: data[k] for k in wanted if k in data}
    update['updated_at'] = datetime.datetime.utcnow()
    mp = db.mongo.db.medical_profiles.find_one({"user_id": user_id})
    if mp:
        db.mongo.db.medical_profiles.update_one({'_id': mp['_id']}, {'$set': update})
    else:
        update['user_id'] = user_id
        update['created_at'] = datetime.datetime.utcnow()
        db.mongo.db.medical_profiles.insert_one(update)
    return jsonify({"success": True}), 200

@bp.route('/api/patient/emergency_contacts', methods=['GET', 'POST', 'DELETE'])
@jwt_required()
@require_roles('patient')
def manage_contacts():
    user_id = ObjectId(get_jwt_identity())
    if request.method == 'GET':
        contacts = list(db.mongo.db.emergency_contacts.find({'user_id': user_id}, {'_id': 0}))
        return jsonify({"success": True, "contacts": contacts}), 200
    if request.method == 'POST':
        data = request.get_json()
        doc = {k: data[k] for k in ["name", "phone", "relation", "priority_order"] if k in data}
        doc['user_id'] = user_id
        db.mongo.db.emergency_contacts.insert_one(doc)
        return jsonify({"success": True}), 201
    if request.method == 'DELETE':
        phone = request.args.get('phone')
        db.mongo.db.emergency_contacts.delete_many({'user_id': user_id, 'phone': phone})
        return jsonify({"success": True}), 200

@bp.route('/api/patient/emergency_contacts/<old_phone>', methods=['PUT'])
@jwt_required()
@require_roles('patient')
def update_contact(old_phone):
    user_id = ObjectId(get_jwt_identity())
    data = request.get_json()
    update = {k: data[k] for k in ["name", "phone", "relation", "priority_order"] if k in data}
    result = db.mongo.db.emergency_contacts.update_one(
        {'user_id': user_id, 'phone': old_phone},
        {'$set': update}
    )
    if result.matched_count == 0:
        return jsonify({"error": "Contact not found"}), 404
    return jsonify({"success": True}), 200

@bp.route('/api/patient/scan_logs', methods=['GET'])
@jwt_required()
@require_roles('patient')
def get_scan_logs():
    user_id = ObjectId(get_jwt_identity())
    qrs = list(db.mongo.db.qr_codes.find({'user_id': user_id}))
    qrs_ids = [q['_id'] for q in qrs]
    logs = list(db.mongo.db.scan_logs.find({'qr_id': {'$in': qrs_ids}}).sort('timestamp', -1).limit(20))
    # Join minimal info for display
    out = []
    for log in logs:
        out.append({
            'timestamp': log['timestamp'],
            'scanner_ip': log.get('scanner_ip'),
            'location': log.get('scanner_location'),
            'qr_id': str(log['qr_id']),
            'unlocked': log.get('unlocked', False),
            'bypass': log.get('bypass', False)
        })
    return jsonify({'success': True, 'logs': out}), 200
