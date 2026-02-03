# SMS Troubleshooting Guide

## Issue: "Emergency alert sent to 0 of 1 contacts"

This means SMS is not being sent. Here's how to fix it:

## Quick Diagnosis

### Step 1: Check Backend Logs
**Render Dashboard → `mediresq-backend` → Logs**

Look for:
- `SMS Provider: fast2sms` (or twilio, textlocal)
- `Fast2SMS API key not configured` ❌
- `Failed to send SMS to...` ❌
- `✅ SMS sent successfully` ✅

### Step 2: Check Environment Variables
**Render Dashboard → `mediresq-backend` → Environment**

Verify these are set:

**For Fast2SMS:**
```
SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=your_api_key_here
```

**For Twilio:**
```
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

## Common Issues & Fixes

### Issue 1: API Key Not Configured

**Error in logs:** `Fast2SMS API key not configured`

**Fix:**
1. Get API key from Fast2SMS dashboard
2. Add to Render environment: `FAST2SMS_API_KEY=your_key`
3. Redeploy backend

### Issue 2: Phone Number Format Wrong

**Error in logs:** `Invalid Indian phone number format`

**Fast2SMS Requirements:**
- Must be 10 digits
- Must start with 6, 7, 8, or 9
- No country code (+91)
- No spaces or dashes

**Examples:**
- ✅ Correct: `9876543210`
- ❌ Wrong: `+919876543210` (has country code)
- ❌ Wrong: `98765 43210` (has space)
- ❌ Wrong: `1234567890` (doesn't start with 6-9)

**Fix:**
- Update emergency contact phone numbers to 10-digit format
- Remove +91, spaces, dashes

### Issue 3: Daily Limit Reached (Fast2SMS)

**Error:** SMS stops working after 100 messages

**Fix:**
- Fast2SMS free tier: 100 SMS/day
- Wait 24 hours or upgrade plan
- Or switch to Twilio

### Issue 4: SMS_PROVIDER Not Set

**Error:** `SMS_PROVIDER is set to 'none'`

**Fix:**
1. Set `SMS_PROVIDER=fast2sms` (or twilio, textlocal)
2. Redeploy backend

### Issue 5: Twilio Credentials Missing

**Error:** `Twilio credentials not configured`

**Fix:**
1. Set all three variables:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER`
2. Redeploy backend

## Step-by-Step Fix

### For Fast2SMS (Indian Numbers)

1. **Get API Key:**
   - Go to: https://www.fast2sms.com/
   - Sign up/login
   - Dashboard → API Keys → Copy key

2. **Set in Render:**
   ```
   SMS_PROVIDER=fast2sms
   FAST2SMS_API_KEY=paste_your_key_here
   ```

3. **Fix Phone Numbers:**
   - Go to Patient Dashboard → Emergency Contacts
   - Edit contacts to use 10-digit format (e.g., `9876543210`)
   - Remove +91, spaces, dashes

4. **Redeploy Backend:**
   - Render Dashboard → Backend → Manual Deploy

5. **Test:**
   - Scan QR code
   - Click "Notify Emergency Contacts"
   - Check backend logs for success

### For Twilio (International)

1. **Create Account:**
   - Go to: https://www.twilio.com/try-twilio
   - Sign up (free trial)
   - Get Account SID, Auth Token, Phone Number

2. **Set in Render:**
   ```
   SMS_PROVIDER=twilio
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

3. **Phone Format:**
   - Must include country code: `+919876543210` (India), `+1234567890` (US)

4. **Redeploy & Test**

## Testing

### Test Phone Number Format

**Fast2SMS:**
```python
# Test in Python:
phone = "9876543210"  # ✅ Correct
phone = "+919876543210"  # ❌ Wrong (will be cleaned to 9876543210)
phone = "1234567890"  # ❌ Wrong (doesn't start with 6-9)
```

**Twilio:**
```python
phone = "+919876543210"  # ✅ Correct (with country code)
phone = "9876543210"  # ❌ Wrong (needs country code)
```

### Check Backend Logs

After clicking "Notify Emergency Contacts", check logs:

**Success:**
```
SMS Provider: fast2sms, Total contacts: 1
Attempting to send SMS to Contact Name at 9876543210
✅ SMS sent successfully to Contact Name at 9876543210
SMS sending complete: 1 sent, 0 failed out of 1 total
```

**Failure:**
```
SMS Provider: fast2sms, Total contacts: 1
Fast2SMS API key not configured
❌ Failed to send SMS to Contact Name at 9876543210
SMS sending complete: 0 sent, 1 failed out of 1 total
```

## Still Not Working?

1. **Check all environment variables are set**
2. **Verify API key is correct** (test on provider's dashboard)
3. **Check phone number format** matches provider requirements
4. **Review backend logs** for specific error messages
5. **Try with your own phone number** first to test

## Quick Test

1. Add your phone number as emergency contact (use correct format)
2. Scan QR code
3. Click "Notify Emergency Contacts"
4. Check your phone for SMS
5. Check backend logs for details
