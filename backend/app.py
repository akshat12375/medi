from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_restful import Api
from flask_pymongo import PyMongo
from flask_mail import Mail
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from config import Config
from db import init_db
from models import init_mongo
import os

from auth import bp as auth_bp
from emergency import bp as emergency_bp
from patient import bp as patient_bp
from qr_manage import bp as qr_manage_bp
from family import bp as family_bp
from doctor import bp as doctor_bp
from ambulance import bp as ambulance_bp
from admin import bp as admin_bp

app = Flask(__name__)
app.config.from_object(Config)

# CORS configuration
# - Dev default: allow all
# - Prod: set CORS_ORIGINS to your frontend URL(s), comma-separated
#   Example: CORS_ORIGINS=https://mediresq-frontend.onrender.com
cors_origins_raw = os.getenv("CORS_ORIGINS", "*").strip()
cors_origins = "*"
if cors_origins_raw != "*":
    cors_origins = [o.strip() for o in cors_origins_raw.split(",") if o.strip()]
CORS(app, resources={r"/api/*": {"origins": cors_origins}})
api = Api(app)
jwt = JWTManager(app)
mongo = PyMongo(app)
init_db(mongo)  # Initialize mongo in db module
init_mongo(mongo)  # Initialize mongo in models module
mail = Mail(app)
limiter = Limiter(key_func=get_remote_address, app=app)

app.register_blueprint(auth_bp)
app.register_blueprint(emergency_bp)
app.register_blueprint(patient_bp)
app.register_blueprint(qr_manage_bp)
app.register_blueprint(family_bp)
app.register_blueprint(doctor_bp)
app.register_blueprint(ambulance_bp)
app.register_blueprint(admin_bp)

@app.route('/')
def index():
    return jsonify({"message": "MediResQ backend up!"}), 200

if __name__ == "__main__":
    # For local development - Render uses gunicorn
    port = int(os.getenv('PORT', 5002))
    app.run(host="0.0.0.0", port=port, debug=False)
