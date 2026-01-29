/**
 * Auth Controller
 * Handle HTTP requests for authentication
 */

const authService = require('../services/auth.service');
const logger = require('../utils/logger');

class AuthController {
  /**
   * POST /api/v1/auth/register/send-otp
   * Send OTP for registration
   */
  async sendRegistrationOTP(req, res) { 
    try {
      const { phone_number, country_code } = req.validatedData;
      
      const result = await authService.sendRegistrationOTP(phone_number, country_code);
      
      res.status(200).json(result);
    } catch (error) {
      logger.error('Send registration OTP error', { error: error.message, phone: req.validatedData?.phone_number });
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * POST /api/v1/auth/register/verify-otp
   * Verify OTP and complete registration
   */
  async verifyRegistrationOTP(req, res) {
    try {
      const { phone_number, otp, name, email } = req.validatedData;
      
      const result = await authService.verifyRegistrationOTP(phone_number, otp, name, email);
      
      res.status(201).json(result);
    } catch (error) {
      console.  error('Verify registration OTP error:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * POST /api/v1/auth/login/send-otp
   * Send OTP for login
   */
  async sendLoginOTP(req, res) {
    try {
      const { phone_number, country_code } = req.validatedData;
      
      const result = await authService.sendLoginOTP(phone_number, country_code);
      
      res.status(200).json(result);
    } catch (error) {
      logger.error('Send login OTP error', { error: error.message, phone: req.validatedData?.phone_number });
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * POST /api/v1/auth/login/verify-otp
   * Verify OTP and complete login
   */
  async verifyLoginOTP(req, res) {
    try {
      const { phone_number, otp } = req.validatedData;
      
      const result = await authService.verifyLoginOTP(phone_number, otp);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Verify login OTP error:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * POST /api/v1/auth/resend-otp
   * Resend OTP
   */
  async resendOTP(req, res) {
    try {
      const { phone_number, purpose } = req.validatedData;
      
      const result = await authService.resendOTP(phone_number, purpose);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Resend OTP error:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * GET /api/v1/auth/me
   * Get current user info
   */
  async getMe(req, res) {
    try {
      const userId = req.user.userId;
      
      const user = await authService.getUserById(userId);
      
      res.status(200).json({
        success: true,
        user
      });
    } catch (error) {
      console.error('Get me error:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new AuthController();

