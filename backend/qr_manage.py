from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from rbac import require_roles
import db
from qr_utils import create_qr_code, validate_qr_token, hash_qr_token
from bson import ObjectId
from datetime import datetime

bp = Blueprint('qr_manage', __name__)

@bp.route('/api/patient/qr', methods=['POST'])
@jwt_required()
@require_roles('patient')
def generate_qr():
    user_id = ObjectId(get_jwt_identity())
    data = request.get_json() or {}
    expiry_type = data.get('expiry_type')
    expiry_date = data.get('expiry_date')
    scan_limit = data.get('scan_limit')
    # Only one active QR at a time, expire others
    db.mongo.db.qr_codes.update_many({'user_id': user_id, 'status': 'active'}, {'$set': {'status': 'expired'}})
    token = create_qr_code(user_id=user_id, expiry_type=expiry_type, expiry_date=expiry_date, scan_limit=scan_limit)
    return jsonify({"success": True, "token": token}), 201

@bp.route('/api/patient/qr', methods=['GET'])
@jwt_required()
@require_roles('patient')
def get_active_qr():
    user_id = ObjectId(get_jwt_identity())
    qr = db.mongo.db.qr_codes.find_one({'user_id': user_id, 'status': 'active'})
    if not qr:
        return jsonify({"exists": False}), 404
    # Expose only what is needed for patient dashboard
    return jsonify({
        "exists": True,
        "token": qr.get('token'),
        "expiry_type": qr.get('expiry_type'),
        "expiry_date": qr.get('expiry_date'),
        "scan_limit": qr.get('scan_limit'),
        "scan_count": qr.get('scan_count', 0),
        "status": qr.get('status'),
        "created_at": qr.get('created_at'),
    }), 200

@bp.route('/api/patient/qr/expire', methods=['POST'])
@jwt_required()
@require_roles('patient')
def expire_qr():
    user_id = ObjectId(get_jwt_identity())
    mongo.db.qr_codes.update_many({'user_id': user_id, 'status': 'active'}, {'$set': {'status': 'expired'}})
    return jsonify({"success": True}), 200

# Get all previous (including expired) for audit/historic
@bp.route('/api/patient/qr/history', methods=['GET'])
@jwt_required()
@require_roles('patient')
def qr_history():
    user_id = ObjectId(get_jwt_identity())
    qrs = list(db.mongo.db.qr_codes.find({'user_id': user_id}).sort('created_at', -1))
    out = [
        {"created_at": q.get('created_at'), "status": q.get('status'), "scan_count": q.get('scan_count', 0), "expiry_type": q.get('expiry_type'), "expiry_date": q.get('expiry_date')}
        for q in qrs
    ]
    return jsonify({"qrs": out}), 200

