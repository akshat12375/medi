import secrets
import hashlib
import datetime
import db

QR_TOKEN_BYTES = 32


def generate_qr_token():
    return secrets.token_urlsafe(QR_TOKEN_BYTES)


def hash_qr_token(token):
    return hashlib.sha256(token.encode()).hexdigest()


def create_qr_code(user_id, expiry_type=None, expiry_date=None, scan_limit=None):
    token = generate_qr_token()
    qr_hash = hash_qr_token(token)
    qr_doc = {
        'user_id': user_id,
        'qr_hash': qr_hash,
        'token': token,  # store plaintext for internal lookups
        'status': 'active',
        'expiry_type': expiry_type,
        'expiry_date': expiry_date,
        'scan_limit': scan_limit,
        'scan_count': 0,
        'created_at': datetime.datetime.utcnow(),
    }
    db.mongo.db.qr_codes.insert_one(qr_doc)
    return token


def validate_qr_token(token):
    if not token:
        return None
    # Try hash lookup first (primary method)
    qr_hash = hash_qr_token(token)
    qr = db.mongo.db.qr_codes.find_one({'qr_hash': qr_hash, 'status': 'active'})
    
    # Fallback: try direct token lookup (in case hash doesn't match)
    if not qr:
        qr = db.mongo.db.qr_codes.find_one({'token': token, 'status': 'active'})
    
    if not qr:
        return None
    # Check expiration rules
    if qr.get('expiry_type') == 'date' and qr.get('expiry_date'):
        if datetime.datetime.utcnow() > qr['expiry_date']:
            return None
    if qr.get('expiry_type') == 'scan' and qr.get('scan_limit') is not None:
        if qr.get('scan_count', 0) >= qr['scan_limit']:
            return None
    return qr


def increment_scan_counter(qr):
    if qr.get('expiry_type') == 'scan' and qr.get('scan_limit') is not None:
        db.mongo.db.qr_codes.update_one({'_id': qr['_id']}, {'$inc': {'scan_count': 1}})

