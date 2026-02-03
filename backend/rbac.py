from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from flask import jsonify

# Example: @require_roles('patient', 'doctor')
def require_roles(*accepted_roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            if 'role' not in claims or claims['role'] not in accepted_roles:
                return jsonify({"error": "Unauthorized"}), 403
            
            # Check account status for sensitive roles
            user_role = claims['role']
            user_status = claims.get('status', 'approved')
            restricted_roles = ['doctor', 'ambulance', 'corporate_admin', 'super_admin']
            
            if user_role in restricted_roles and user_status != 'approved':
                return jsonify({
                    "error": "Your account is pending approval. Access denied.",
                    "status": user_status
                }), 403
            
            return fn(*args, **kwargs)
        return wrapper
    return decorator

