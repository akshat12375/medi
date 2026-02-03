# MediResQ - First Scan, First Action

A production-ready emergency medical QR system that enables instant access to critical medical information during emergencies.

## 🚀 Features

- **QR-Based Emergency Access**: Scan QR code to instantly view critical medical information
- **Role-Based Dashboards**: Separate dashboards for Patients, Family, Doctors, and Ambulance responders
- **Secure Authentication**: JWT tokens, OTP verification, and role-based access control
- **Medical Profile Management**: Complete medical history, allergies, medications, and emergency contacts
- **Emergency Actions**: Call ambulance, notify hospital, alert emergency contacts with one click
- **Real-Time Tracking**: Monitor emergency events and QR scan history
- **HIPAA-Inspired Security**: Encrypted data, secure access controls, audit logs

## 🛠️ Tech Stack

### Backend
- Python Flask
- Flask-RESTful
- Flask-JWT-Extended
- Flask-PyMongo (MongoDB)
- Flask-CORS
- Flask-Mail
- PyOTP
- Cryptography

### Frontend
- React 18
- React Router
- Tailwind CSS
- QRCode.react

### Database
- MongoDB

## 📋 Prerequisites

- Python 3.11+
- Node.js 20+
- MongoDB (running on localhost:27017)
- Docker (optional)

## 🚀 Quick Start

### Using Docker Compose

```bash
docker compose up --build
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- MongoDB: localhost:27017

### Manual Setup

#### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

#### Frontend

```bash
cd frontend
npm install
npm start
```

## 📖 Usage

1. **Register** a new account at `/signup`
2. **Login** at `/login` (password or OTP)
3. **Complete** your medical profile
4. **Generate** your emergency QR code
5. **Share** your QR code for emergency access

### Testing Emergency Flow

1. Generate a QR code in Patient Dashboard
2. Copy the QR token from the response
3. Visit `/e/YOUR_QR_TOKEN` to simulate emergency scan
4. Test emergency action buttons

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for detailed testing instructions.

## 🔐 User Roles

- **Patient**: Manage medical profile, QR codes, emergency contacts
- **Family**: Track family members' emergencies
- **Doctor**: View emergencies, access patient data
- **Ambulance**: Respond to emergency requests
- **Corporate Admin**: Manage employee QR codes (coming soon)
- **Super Admin**: System administration (coming soon)

## 📁 Project Structure

```
mediresq/
├── backend/
│   ├── app.py              # Main Flask application
│   ├── config.py           # Configuration
│   ├── models.py           # Data models
│   ├── auth.py             # Authentication endpoints
│   ├── patient.py          # Patient endpoints
│   ├── emergency.py        # Emergency endpoints
│   ├── qr_manage.py        # QR management
│   ├── family.py           # Family endpoints
│   ├── doctor.py           # Doctor endpoints
│   ├── ambulance.py        # Ambulance endpoints
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.js          # Main React app
│   │   ├── pages/          # Page components
│   │   └── index.js        # Entry point
│   └── package.json        # Node dependencies
└── docker-compose.yml       # Docker setup
```

## 🔒 Security Features

- JWT authentication with refresh tokens
- OTP verification for sensitive operations
- Role-based access control (RBAC)
- QR code expiry (date/scan/manual)
- IP-based rate limiting
- Secure password hashing
- HTTPS-ready (configure in production)

## 📝 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - Password login
- `POST /api/otp/send` - Send OTP
- `POST /api/otp/verify` - Verify OTP

### Patient
- `GET /api/patient/profile` - Get profile
- `POST /api/patient/medical_profile` - Update medical profile
- `GET /api/patient/emergency_contacts` - Get contacts
- `POST /api/patient/emergency_contacts` - Add contact
- `GET /api/patient/qr` - Get QR code
- `POST /api/patient/qr` - Generate QR code
- `GET /api/patient/scan_logs` - Get scan history

### Emergency
- `GET /api/qr/scan/<token>` - Scan QR code
- `POST /api/qr/unlock/<token>` - Unlock expanded data
- `POST /api/emergency/action/<token>` - Emergency actions

## 🧪 Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing instructions.

## 📄 License

This project is for demonstration purposes.

## 🤝 Contributing

This is a production-ready template. Customize as needed for your deployment.

---

**MediResQ** - Saving lives through instant medical information access.

