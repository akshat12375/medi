# 📱 SMS Notifications - Quick Setup

## ✅ What's Implemented

When someone scans a QR code and clicks **"Notify Emergency Contacts"**, the system will now send SMS messages to all emergency contacts with:
- Patient's name
- Emergency alert message
- Google Maps link to location (if available)

## 🚀 Quick Setup (Fast2SMS - Free for Indian Numbers)

### Step 1: Get Free API Key (2 minutes)

1. Go to: **https://www.fast2sms.com/**
2. Click "Sign Up" (free account)
3. Verify your email
4. Go to **Dashboard → API Keys**
5. Copy your API key

### Step 2: Configure in Render (1 minute)

1. **Render Dashboard** → `mediresq-backend` → **Environment**
2. Add these variables:

```
SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=paste_your_api_key_here
```

### Step 3: Redeploy Backend (2 minutes)

1. **Render Dashboard** → `mediresq-backend`
2. Click **"Manual Deploy"** → **"Deploy latest commit"**
3. Wait for deployment (~2-3 minutes)

### Step 4: Test! 🎉

1. Scan a QR code
2. Click **"👨‍👩‍👧 Notify Emergency Contacts"**
3. Emergency contacts will receive SMS! 📱

## 📋 Free Tier Limits

- **Fast2SMS**: 100 SMS per day (free)
- **Twilio**: $15 credit (~1000 SMS) in free trial
- **TextLocal**: Limited free tier

## 🔧 Alternative: Twilio (International Numbers)

If you need to send to international numbers:

1. Sign up: **https://www.twilio.com/try-twilio**
2. Get Account SID, Auth Token, and Phone Number
3. Set in Render:

```
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

## 📝 SMS Message Format

Emergency contacts receive:

```
🚨 EMERGENCY ALERT 🚨

[Patient Name] needs immediate medical assistance!
Location: https://maps.google.com/?q=lat,lng

This is an automated alert from MediResQ. Please respond immediately.
```

## ✅ Testing

1. Add your own phone number as an emergency contact
2. Scan the QR code
3. Click "Notify Emergency Contacts"
4. Check your phone for the SMS!

## 🐛 Troubleshooting

**SMS not sending?**
- Check backend logs in Render
- Verify API key is correct
- Check if daily limit reached (Fast2SMS: 100/day)

**Wrong phone format?**
- Fast2SMS: Must be 10-digit Indian number (e.g., `9876543210`)
- Twilio: Must include country code (e.g., `+919876543210`)

## 📚 Full Documentation

See `SMS_SETUP_GUIDE.md` for detailed setup instructions for all providers.
