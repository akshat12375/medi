import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'mediresq_default_dev_secret_change_in_production')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'mediresq_jwt_secret_change_in_production')
    JWT_ACCESS_TOKEN_EXPIRES = False  # For development
    MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/mediresq')
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'localhost')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 8025))
    MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'False').lower() == 'true'
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@mediresq.in')

