from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from rbac import require_roles
import db
from bson import ObjectId
import datetime

bp = Blueprint('admin', __name__)

# Get pending users (only super_admin can approve)
@bp.route('/api/admin/pending-users', methods=['GET'])
@jwt_required()
@require_roles('super_admin')
def get_pending_users():
    pending = list(db.mongo.db.users.find({
        "status": "pending"
    }).sort("created_at", -1))
    
    out = []
    for user in pending:
        out.append({
            "user_id": str(user["_id"]),
            "name": user.get("name"),
            "email": user.get("email"),
            "phone": user.get("phone"),
            "role": user.get("role"),
            "created_at": user.get("created_at"),
        })
    return jsonify({"success": True, "users": out}), 200

# Approve user
@bp.route('/api/admin/approve-user/<user_id>', methods=['POST'])
@jwt_required()
@require_roles('super_admin')
def approve_user(user_id):
    admin_id = ObjectId(get_jwt_identity())
    result = db.mongo.db.users.update_one(
        {"_id": ObjectId(user_id), "status": "pending"},
        {
            "$set": {
                "status": "approved",
                "approved_at": datetime.datetime.utcnow(),
                "approved_by": admin_id
            }
        }
    )
    if result.matched_count == 0:
        return jsonify({"error": "User not found or already processed"}), 404
    return jsonify({"success": True, "message": "User approved"}), 200

# Reject user
@bp.route('/api/admin/reject-user/<user_id>', methods=['POST'])
@jwt_required()
@require_roles('super_admin')
def reject_user(user_id):
    admin_id = ObjectId(get_jwt_identity())
    data = request.get_json() or {}
    reason = data.get('reason', 'Account rejected by administrator')
    
    result = db.mongo.db.users.update_one(
        {"_id": ObjectId(user_id), "status": "pending"},
        {
            "$set": {
                "status": "rejected",
                "rejected_at": datetime.datetime.utcnow(),
                "rejected_by": admin_id,
                "rejection_reason": reason
            }
        }
    )
    if result.matched_count == 0:
        return jsonify({"error": "User not found or already processed"}), 404
    return jsonify({"success": True, "message": "User rejected"}), 200

# Get all users (for admin dashboard)
@bp.route('/api/admin/users', methods=['GET'])
@jwt_required()
@require_roles('super_admin')
def get_all_users():
    role_filter = request.args.get('role')
    status_filter = request.args.get('status')
    
    query = {}
    if role_filter:
        query['role'] = role_filter
    if status_filter:
        query['status'] = status_filter
    
    users = list(db.mongo.db.users.find(query).sort("created_at", -1).limit(100))
    
    out = []
    for user in users:
        out.append({
            "user_id": str(user["_id"]),
            "name": user.get("name"),
            "email": user.get("email"),
            "phone": user.get("phone"),
            "role": user.get("role"),
            "status": user.get("status", "approved"),
            "created_at": user.get("created_at"),
            "approved_at": user.get("approved_at"),
        })
    return jsonify({"success": True, "users": out}), 200

