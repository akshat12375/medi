"""
SMS Service Module
Supports multiple free SMS providers:
1. Twilio (free trial - $15 credit)
2. Fast2SMS (Indian numbers - 100 free SMS/day)
3. TextLocal (free tier)
"""

import os
import requests
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

# SMS Provider Configuration
SMS_PROVIDER = os.getenv('SMS_PROVIDER', 'fast2sms').lower()  # 'twilio', 'fast2sms', 'textlocal', 'none'

# Twilio Configuration
TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID', '')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN', '')
TWILIO_PHONE_NUMBER = os.getenv('TWILIO_PHONE_NUMBER', '')

# Fast2SMS Configuration (Free tier: 100 SMS/day for Indian numbers)
FAST2SMS_API_KEY = os.getenv('FAST2SMS_API_KEY', '')
FAST2SMS_SENDER_ID = os.getenv('FAST2SMS_SENDER_ID', 'MEDIRESQ')

# TextLocal Configuration
TEXTLOCAL_API_KEY = os.getenv('TEXTLOCAL_API_KEY', '')
TEXTLOCAL_SENDER = os.getenv('TEXTLOCAL_SENDER', 'MEDIRESQ')


def send_sms_twilio(phone: str, message: str) -> bool:
    """Send SMS using Twilio (free trial available)."""
    try:
        from twilio.rest import Client
        
        if not all([TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER]):
            logger.warning("Twilio credentials not configured")
            return False
        
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        
        # Format phone number (ensure it starts with +)
        if not phone.startswith('+'):
            phone = '+' + phone.lstrip('+')
        
        message = client.messages.create(
            body=message,
            from_=TWILIO_PHONE_NUMBER,
            to=phone
        )
        
        logger.info(f"Twilio SMS sent to {phone}: {message.sid}")
        return True
    except Exception as e:
        logger.error(f"Twilio SMS error: {str(e)}")
        return False


def send_sms_fast2sms(phone: str, message: str) -> bool:
    """Send SMS using Fast2SMS (free tier: 100 SMS/day for Indian numbers)."""
    try:
        if not FAST2SMS_API_KEY:
            logger.error("Fast2SMS API key not configured. Set FAST2SMS_API_KEY environment variable.")
            return False
        
        # Log API key status (first 4 chars only for security)
        api_key_preview = FAST2SMS_API_KEY[:4] + "..." if len(FAST2SMS_API_KEY) > 4 else "empty"
        logger.info(f"Fast2SMS API key: {api_key_preview} (length: {len(FAST2SMS_API_KEY)})")
        
        # Fast2SMS works with Indian numbers (10 digits)
        # Remove +91 or country code if present, remove spaces and dashes
        phone_clean = phone.replace('+91', '').replace('+', '').replace(' ', '').replace('-', '').strip()
        
        # Check if it's a valid 10-digit Indian number
        if len(phone_clean) != 10 or not phone_clean.isdigit():
            logger.warning(f"Fast2SMS: Invalid Indian phone number format. Expected 10 digits, got: {phone} (cleaned: {phone_clean})")
            return False
        
        # Validate Indian mobile number (should start with 6, 7, 8, or 9)
        if phone_clean[0] not in ['6', '7', '8', '9']:
            logger.warning(f"Fast2SMS: Invalid Indian mobile number. Must start with 6, 7, 8, or 9. Got: {phone_clean}")
            return False
        
        url = "https://www.fast2sms.com/dev/bulkV2"
        
        # Fast2SMS API expects numbers as comma-separated string for bulk, or single number
        payload = {
            "route": "q",  # 'q' for quick route (transactional), 'dlt' for DLT route
            "message": message,
            "language": "english",
            "numbers": phone_clean  # Single number as string
        }
        
        headers = {
            "authorization": FAST2SMS_API_KEY,
            "Content-Type": "application/json"
        }
        
        logger.debug(f"Fast2SMS payload: {payload}")
        
        logger.info(f"Fast2SMS: Sending SMS to {phone_clean}, API key present: {bool(FAST2SMS_API_KEY)}")
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        logger.info(f"Fast2SMS: Response status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            logger.info(f"Fast2SMS: Response body: {result}")
            
            # Fast2SMS returns success in 'return' field
            if result.get('return'):
                logger.info(f"✅ Fast2SMS sent successfully to {phone}: Message ID: {result.get('request_id', 'N/A')}")
                return True
            else:
                # Extract error message from Fast2SMS response
                error_msg = result.get('message', 'Unknown error')
                logger.error(f"❌ Fast2SMS API error: {error_msg}. Full response: {result}")
                return False
        else:
            # Try to get error message from response
            try:
                error_body = response.json()
                error_msg = error_body.get('message', f'HTTP {response.status_code}')
            except:
                error_msg = f'HTTP {response.status_code}: {response.text[:200]}'
            
            logger.error(f"❌ Fast2SMS HTTP error {response.status_code}: {error_msg}")
            return False
            
    except requests.exceptions.RequestException as e:
        logger.error(f"❌ Fast2SMS network error: {str(e)}")
        return False
    except Exception as e:
        logger.error(f"❌ Fast2SMS unexpected error: {str(e)}", exc_info=True)
        return False


def send_sms_textlocal(phone: str, message: str) -> bool:
    """Send SMS using TextLocal (free tier available)."""
    try:
        if not TEXTLOCAL_API_KEY:
            logger.warning("TextLocal API key not configured")
            return False
        
        # Format phone number (remove + and spaces)
        phone_clean = phone.replace('+', '').replace(' ', '').replace('-', '')
        
        url = "https://api.textlocal.in/send/"
        
        payload = {
            "apikey": TEXTLOCAL_API_KEY,
            "numbers": phone_clean,
            "message": message,
            "sender": TEXTLOCAL_SENDER
        }
        
        response = requests.post(url, data=payload, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('status') == 'success':
                logger.info(f"TextLocal SMS sent to {phone}")
                return True
            else:
                logger.error(f"TextLocal error: {result}")
                return False
        else:
            logger.error(f"TextLocal HTTP error: {response.status_code}")
            return False
            
    except Exception as e:
        logger.error(f"TextLocal error: {str(e)}")
        return False


def send_emergency_sms(phone: str, patient_name: str, location: Optional[Dict] = None) -> bool:
    """
    Send emergency SMS notification to a contact.
    
    Args:
        phone: Contact's phone number
        patient_name: Name of the patient in emergency
        location: Optional location dict with 'lat' and 'lng'
    
    Returns:
        bool: True if SMS sent successfully, False otherwise
    """
    if SMS_PROVIDER == 'none':
        logger.info(f"SMS disabled - would send to {phone}: Emergency alert for {patient_name}")
        return False
    
    # Check if provider is configured
    if SMS_PROVIDER == 'fast2sms' and not FAST2SMS_API_KEY:
        logger.error("Fast2SMS API key not configured. Set FAST2SMS_API_KEY environment variable.")
        return False
    elif SMS_PROVIDER == 'twilio' and not all([TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER]):
        logger.error("Twilio credentials not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER.")
        return False
    elif SMS_PROVIDER == 'textlocal' and not TEXTLOCAL_API_KEY:
        logger.error("TextLocal API key not configured. Set TEXTLOCAL_API_KEY environment variable.")
        return False
    
    # Format emergency message
    location_text = ""
    if location:
        lat = location.get('lat', '')
        lng = location.get('lng', '')
        if lat and lng:
            location_text = f"\nLocation: https://maps.google.com/?q={lat},{lng}"
    
    message = f"🚨 EMERGENCY ALERT 🚨\n\n{patient_name} needs immediate medical assistance!{location_text}\n\nThis is an automated alert from MediResQ. Please respond immediately."
    
    logger.info(f"Attempting to send SMS via {SMS_PROVIDER} to {phone}")
    
    # Try to send based on configured provider
    success = False
    
    if SMS_PROVIDER == 'twilio':
        success = send_sms_twilio(phone, message)
    elif SMS_PROVIDER == 'fast2sms':
        success = send_sms_fast2sms(phone, message)
    elif SMS_PROVIDER == 'textlocal':
        success = send_sms_textlocal(phone, message)
    else:
        logger.warning(f"Unknown SMS provider: {SMS_PROVIDER}. Set SMS_PROVIDER to 'fast2sms', 'twilio', 'textlocal', or 'none'")
    
    if not success:
        logger.warning(f"Failed to send SMS to {phone} via {SMS_PROVIDER}")
    
    return success


def send_bulk_emergency_sms(contacts: List[Dict], patient_name: str, location: Optional[Dict] = None) -> Dict:
    """
    Send emergency SMS to multiple contacts.
    
    Args:
        contacts: List of contact dicts with 'name' and 'phone'
        patient_name: Name of the patient
        location: Optional location dict
    
    Returns:
        Dict with 'sent', 'failed', 'total' counts and error messages
    """
    results = {
        'sent': 0,
        'failed': 0,
        'total': len(contacts),
        'details': [],
        'errors': []
    }
    
    # Log SMS provider status
    logger.info(f"SMS Provider: {SMS_PROVIDER}, Total contacts: {len(contacts)}")
    
    if not contacts:
        logger.warning("No emergency contacts found")
        results['errors'].append("No emergency contacts found")
        return results
    
    # Check provider configuration
    if SMS_PROVIDER == 'none':
        results['errors'].append("SMS is disabled. Set SMS_PROVIDER environment variable.")
        logger.warning("SMS_PROVIDER is set to 'none' - SMS disabled")
    elif SMS_PROVIDER == 'fast2sms' and not FAST2SMS_API_KEY:
        results['errors'].append("Fast2SMS API key not configured. Set FAST2SMS_API_KEY in environment variables.")
        logger.error("Fast2SMS API key missing")
    elif SMS_PROVIDER == 'twilio' and not all([TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER]):
        results['errors'].append("Twilio credentials not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER.")
        logger.error("Twilio credentials missing")
    elif SMS_PROVIDER == 'textlocal' and not TEXTLOCAL_API_KEY:
        results['errors'].append("TextLocal API key not configured. Set TEXTLOCAL_API_KEY in environment variables.")
        logger.error("TextLocal API key missing")
    
    for contact in contacts:
        phone = contact.get('phone', '')
        name = contact.get('name', 'Contact')
        
        if not phone:
            results['failed'] += 1
            results['details'].append({'name': name, 'phone': phone, 'status': 'no_phone', 'error': 'Phone number missing'})
            logger.warning(f"Contact {name} has no phone number")
            continue
        
        logger.info(f"Attempting to send SMS to {name} at {phone}")
        success = send_emergency_sms(phone, patient_name, location)
        
        if success:
            results['sent'] += 1
            results['details'].append({'name': name, 'phone': phone, 'status': 'sent'})
            logger.info(f"✅ SMS sent successfully to {name} at {phone}")
        else:
            results['failed'] += 1
            error_msg = f"Failed to send SMS to {phone}. Check logs for details."
            results['details'].append({'name': name, 'phone': phone, 'status': 'failed', 'error': error_msg})
            logger.error(f"❌ Failed to send SMS to {name} at {phone}")
    
    logger.info(f"SMS sending complete: {results['sent']} sent, {results['failed']} failed out of {results['total']} total")
    
    return results
