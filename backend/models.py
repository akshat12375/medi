import datetime

# This will be initialized in app.py
mongo = None

def init_mongo(app_mongo):
    global mongo
    mongo = app_mongo

# User Roles
def get_roles():
    return [
        "patient",
        "bystander",
        "family",
        "doctor",
        "ambulance",
        "corporate_admin",
        "super_admin",
    ]

# User Schema
# (MongoDB is schema-less, but this is for organization)
def user_document():
    return {
        "name": "",
        "phone": "",
        "email": "",
        "role": "patient",  # One of get_roles()
        "hashed_password": "",
        "status": "approved",  # "pending", "approved", "rejected"
        "created_at": datetime.datetime.utcnow(),
        "approved_at": None,
        "approved_by": None,  # Admin user_id who approved
    }

def medical_profile_document():
    return {
        "user_id": None,      # Reference to Users._id
        "blood_group": "",
        "allergies": [],
        "chronic_conditions": [],
        "current_medications": [],
        "critical_notes": "",
        "created_at": datetime.datetime.utcnow(),
        "updated_at": datetime.datetime.utcnow(),
    }

def emergency_contact_document():
    return {
        "user_id": None,     # Reference to Users._id
        "name": "",
        "phone": "",
        "relation": "",
        "priority_order": 0
    }

def qr_code_document():
    return {
        "qr_id": None,
        "user_id": None,
        "qr_hash": "",
        "status": "active",
        "expiry_type": None,  # 'date', 'scan', 'manual'
        "expiry_date": None,
        "scan_limit": None,
    }

def scan_log_document():
    return {
        "qr_id": None,
        "scanner_ip": "",
        "scanner_location": {},
        "timestamp": datetime.datetime.utcnow(),
    }

def emergency_event_document():
    return {
        "event_id": None,
        "qr_id": None,
        "location": {},
        "ambulance_called": False,
        "hospital_notified": False,
        "status": "active",
        "created_at": datetime.datetime.utcnow(),
        "updated_at": datetime.datetime.utcnow(),
    }
