/**
 * WhatsApp Service
 * Sends messages via Twilio WhatsApp API
 */

const twilio = require('twilio');
const logger = require('../utils/logger');

class WhatsAppService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; // Twilio Sandbox

    if (!this.accountSid || !this.authToken) {
      logger.warn('Twilio credentials not configured. WhatsApp messages will be logged only.');
      this.client = null;
    } else {
      this.client = twilio(this.accountSid, this.authToken);
      logger.info('Twilio WhatsApp client initialized');
    }
  }

  /**
   * Format phone number for WhatsApp
   */
  formatPhoneNumber(phone) {
    // Ensure phone starts with + and country code
    if (!phone.startsWith('+')) {
      phone = '+' + phone;
    }
    return `whatsapp:${phone}`;
  }

  /**
   * Create OTP message in Arabic and English
   */
  createOTPMessage(otp, expiryMinutes = 5) {
    return `مرحباً / Hello!

Your verification code is: *${otp}*
رمز التحقق الخاص بك: *${otp}*

Valid for ${expiryMinutes} minutes.
صالح لمدة ${expiryMinutes} دقائق.

⚠️ Do not share this code with anyone.
⚠️ لا تشارك هذا الرمز مع أي شخص.

- E-Commerce Express`;
  }

  /**
   * Send OTP via WhatsApp
   */
  async sendOTP(phone, otp, expiryMinutes = 5) {
    const to = this.formatPhoneNumber(phone);
    const message = this.createOTPMessage(otp, expiryMinutes);

    try {
      if (!this.client) {
        // Development mode - log to console
        logger.info('WhatsApp OTP (Development Mode)', {
          to: phone,
          otp: otp,
          message: message
        });
        return {
          success: true,
          sid: 'DEV_MODE_' + Date.now(),
          message: 'OTP logged to console (development mode)'
        };
      }

      // Production mode - send via Twilio
      const result = await this.client.messages.create({
        from: this.whatsappNumber,
        to: to,
        body: message
      });

      logger.info('WhatsApp OTP sent successfully', {
        phone: phone,
        sid: result.sid
      });

      return {
        success: true,
        sid: result.sid,
        message: 'OTP sent successfully'
      };

    } catch (error) {
      logger.error('WhatsApp send error', {
        phone: phone,
        error: error.message
      });
      
      // Log the OTP in development for testing
      if (process.env.NODE_ENV === 'development') {
        logger.info('WhatsApp OTP (Fallback)', {
          to: phone,
          otp: otp
        });
      }

      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }

  /**
   * Send welcome message
   */
  async sendWelcomeMessage(phone, name) {
    const to = this.formatPhoneNumber(phone);
    const message = `مرحباً ${name} / Welcome ${name}! 

Thank you for registering with E-Commerce Express! 🎉
شكراً لتسجيلك في E-Commerce Express! 🎉

You can now start shopping.
يمكنك الآن البدء بالتسوق.

Happy Shopping! 🛍️`;

    try {
      if (!this.client) {
        logger.info('Welcome message (dev mode)', { phone, name });
        return { success: true, message: 'Welcome message logged' };
      }

      const result = await this.client.messages.create({
        from: this.whatsappNumber,
        to: to,
        body: message
      });

      logger.info('Welcome message sent', { phone, sid: result.sid });
      return { success: true, sid: result.sid };
    } catch (error) {
      logger.error('Failed to send welcome message', { error: error.message });
      // Don't throw error for welcome message
      return { success: false, error: error.message };
    }
  }
}

module.exports = new WhatsAppService();

