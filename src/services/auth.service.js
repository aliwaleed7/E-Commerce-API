/**
 * Auth Service
 * Business logic for authentication (register, login, OTP)
 */

const prisma = require('../config/prisma');
const otpService = require('./otp.service');
const whatsappService = require('./whatsapp.service');
const { generateToken } = require('../utils/jwt');
const logger = require('../utils/logger');

class AuthService {
  /**
   * Send OTP for registration
   */
  async sendRegistrationOTP(phoneNumber, countryCode = '+964') {
    const fullPhone = phoneNumber.startsWith('+') ? phoneNumber : countryCode + phoneNumber;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { phone_number: fullPhone }
    });

    if (existingUser) {
      throw new Error('Phone number already registered. Please login instead.');
    }

    // Generate and store OTP
    const { otp, expiresIn } = await otpService.generateAndStoreOTP(fullPhone, 'register');

    // Send OTP via WhatsApp
    await whatsappService.sendOTP(fullPhone, otp, Math.floor(expiresIn / 60));

    return {
      success: true,
      message: 'OTP sent to your WhatsApp',
      phone_number: fullPhone,
      expires_in: expiresIn
    };
  }

  /**
   * Verify OTP and complete registration
   */
  async verifyRegistrationOTP(phoneNumber, otp, name, email = null) {
    const fullPhone = phoneNumber.startsWith('+') ? phoneNumber : '+964' + phoneNumber;

    // Verify OTP
    await otpService.verifyOTP(fullPhone, otp, 'register');

    // Check if user was created in the meantime
    const existingUser = await prisma.user.findUnique({
      where: { phone_number: fullPhone }
    });

    if (existingUser) {
      throw new Error('User already registered');
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        phone_number: fullPhone,
        country_code: fullPhone.substring(0, 4), // +964
        name: name,
        email: email,
        role: 'customer',
        is_phone_verified: true
      }
    });

    // Send welcome message (don't wait for it)
    whatsappService.sendWelcomeMessage(fullPhone, name).catch(err => {
      logger.error('Failed to send welcome message', { error: err.message, phone: fullPhone });
    });

    // Generate JWT token
    const token = generateToken({
      userId: user.id.toString(),
      phone: user.phone_number,
      role: user.role
    });

    // Remove sensitive data
    delete user.password;

    return {
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user.id.toString(),
        name: user.name,
        phone_number: user.phone_number,
        email: user.email,
        role: user.role,
        is_phone_verified: user.is_phone_verified
      }
    };
  }

  /**
   * Send OTP for login
   */
  async sendLoginOTP(phoneNumber, countryCode = '+964') {
    const fullPhone = phoneNumber.startsWith('+') ? phoneNumber : countryCode + phoneNumber;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { phone_number: fullPhone }
    });

    if (!user) {
      throw new Error('Phone number not registered. Please register first.');
    }

    // Generate and store OTP
    const { otp, expiresIn } = await otpService.generateAndStoreOTP(fullPhone, 'login');

    // Send OTP via WhatsApp
    await whatsappService.sendOTP(fullPhone, otp, Math.floor(expiresIn / 60));

    return {
      success: true,
      message: 'OTP sent to your WhatsApp',
      phone_number: fullPhone,
      expires_in: expiresIn
    };
  }

  /**
   * Verify OTP and complete login
   */
  async verifyLoginOTP(phoneNumber, otp) {
    const fullPhone = phoneNumber.startsWith('+') ? phoneNumber : '+964' + phoneNumber;

    // Verify OTP
    await otpService.verifyOTP(fullPhone, otp, 'login');

    // Get user
    const user = await prisma.user.findUnique({
      where: { phone_number: fullPhone }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Update phone verification status if not verified
    if (!user.is_phone_verified) {
      await prisma.user.update({
        where: { id: user.id },
        data: { is_phone_verified: true }
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id.toString(),
      phone: user.phone_number,
      role: user.role
    });

    // Remove sensitive data
    delete user.password;

    return {
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id.toString(),
        name: user.name,
        phone_number: user.phone_number,
        email: user.email,
        role: user.role,
        is_phone_verified: user.is_phone_verified
      }
    };
  }

  /**
   * Resend OTP
   */
  async resendOTP(phoneNumber, purpose = 'register') {
    const fullPhone = phoneNumber.startsWith('+') ? phoneNumber : '+964' + phoneNumber;

    // Generate and store new OTP
    const { otp, expiresIn } = await otpService.resendOTP(fullPhone, purpose);

    // Send OTP via WhatsApp
    await whatsappService.sendOTP(fullPhone, otp, Math.floor(expiresIn / 60));

    return {
      success: true,
      message: 'OTP resent successfully',
      phone_number: fullPhone,
      expires_in: expiresIn
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) }
    });

    if (!user) {
      throw new Error('User not found');
    }

    delete user.password;
    
    return {
      ...user,
      id: user.id.toString()
    };
  }
}

module.exports = new AuthService();

