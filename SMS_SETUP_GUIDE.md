# SMS Notification Setup Guide

## Overview
MediResQ now supports sending free SMS notifications to emergency contacts when someone clicks "Notify Emergency Contacts" on the QR scan page.

## Supported Free SMS Providers

### 1. Fast2SMS (Recommended for Indian Numbers)
- **Free Tier**: 100 SMS per day
- **Works with**: Indian phone numbers (10 digits)
- **Setup**: Very easy, just need API key
- **Best for**: Indian users

### 2. Twilio (Recommended for International)
- **Free Trial**: $15 credit (enough for ~1000 SMS)
- **Works with**: International numbers
- **Setup**: Requires account creation
- **Best for**: International users

### 3. TextLocal
- **Free Tier**: Limited free SMS
- **Works with**: International numbers
- **Setup**: Requires account creation

## Quick Setup (Fast2SMS - Easiest for Indian Numbers)

### Step 1: Get Fast2SMS API Key

1. Go to: https://www.fast2sms.com/
2. Sign up for a free account
3. Go to Dashboard → API Keys
4. Copy your API key

### Step 2: Configure in Render

1. Render Dashboard → `mediresq-backend` → Environment
2. Add these environment variables:

```
SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=your_api_key_here
FAST2SMS_SENDER_ID=MEDIRESQ
```

### Step 3: Redeploy Backend

- Render Dashboard → `mediresq-backend` → "Manual Deploy"
- Wait for deployment

### Step 4: Test

1. Scan a QR code
2. Click "Notify Emergency Contacts"
3. Emergency contacts should receive SMS!

## Setup for Twilio (International Numbers)

### Step 1: Create Twilio Account

1. Go to: https://www.twilio.com/try-twilio
2. Sign up (free trial with $15 credit)
3. Get your Account SID and Auth Token from Dashboard

### Step 2: Get a Phone Number

1. In Twilio Console → Phone Numbers → Buy a number
2. Choose a number (free trial includes one)
3. Copy the phone number (format: +1234567890)

### Step 3: Configure in Render

```
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### Step 4: Redeploy Backend

## Setup for TextLocal

### Step 1: Create Account

1. Go to: https://www.textlocal.in/
2. Sign up for free account
3. Get API key from Dashboard

### Step 2: Configure in Render

```
SMS_PROVIDER=textlocal
TEXTLOCAL_API_KEY=your_api_key
TEXTLOCAL_SENDER=MEDIRESQ
```

## Environment Variables Reference

### Required (based on provider)

**For Fast2SMS:**
```
SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=your_api_key
FAST2SMS_SENDER_ID=MEDIRESQ (optional)
```

**For Twilio:**
```
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

**For TextLocal:**
```
SMS_PROVIDER=textlocal
TEXTLOCAL_API_KEY=your_api_key
TEXTLOCAL_SENDER=MEDIRESQ (optional)
```

**To Disable SMS:**
```
SMS_PROVIDER=none
```

## SMS Message Format

Emergency contacts will receive:

```
🚨 EMERGENCY ALERT 🚨

[Patient Name] needs immediate medical assistance!
Location: https://maps.google.com/?q=lat,lng

This is an automated alert from MediResQ. Please respond immediately.
```

## Testing

### Test Without Real SMS (Development)

Set `SMS_PROVIDER=none` - SMS will be logged but not sent.

### Test With Real SMS

1. Add an emergency contact with your own phone number
2. Scan the QR code
3. Click "Notify Emergency Contacts"
4. Check your phone for the SMS

## Troubleshooting

### SMS Not Sending

1. **Check Backend Logs:**
   - Render Dashboard → Backend → Logs
   - Look for SMS-related errors

2. **Verify Environment Variables:**
   - Make sure all required variables are set
   - Check for typos in API keys

3. **Check Phone Number Format:**
   - Fast2SMS: Must be 10-digit Indian number (no +91)
   - Twilio: Must include country code (+91 for India, +1 for US, etc.)
   - TextLocal: Can include country code

4. **Verify API Credentials:**
   - Test API key on provider's dashboard
   - Check if free tier limits are reached

### Fast2SMS Specific Issues

- **"Invalid number"**: Phone must be 10 digits, Indian number
- **"Daily limit reached"**: Free tier allows 100 SMS/day
- **Solution**: Wait 24 hours or upgrade plan

### Twilio Specific Issues

- **"Invalid phone number"**: Must include country code (+91, +1, etc.)
- **"Insufficient balance"**: Free trial credit exhausted
- **Solution**: Add credit or use different provider

## Cost Comparison

| Provider | Free Tier | Cost After Free Tier |
|----------|-----------|---------------------|
| Fast2SMS | 100 SMS/day | ₹0.20-0.50 per SMS |
| Twilio | $15 credit (~1000 SMS) | $0.0075 per SMS |
| TextLocal | Limited | Varies by country |

## Recommendations

- **For Indian users**: Use Fast2SMS (100 free SMS/day)
- **For International**: Use Twilio (free trial, then pay-as-you-go)
- **For testing**: Set `SMS_PROVIDER=none` to log without sending

## Security Notes

⚠️ **Important:**
- Never commit API keys to Git
- Store all credentials in Render environment variables
- Rotate API keys periodically
- Monitor SMS usage to prevent abuse

## Next Steps

After setup:
1. Test with your own phone number
2. Monitor backend logs for any errors
3. Check SMS delivery rates
4. Consider adding email notifications as backup
