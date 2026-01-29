/**
 * Auth Routes
 * Define authentication endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authValidators, validate } = require('../validators/auth.validator');
const { authenticateToken } = require('../middleware/auth.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiter for OTP endpoints (prevent spam)
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Max 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many OTP requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ============================================
// PUBLIC ROUTES (No authentication required)
// ============================================

/**
 * POST /api/v1/auth/register/send-otp
 * Send OTP for registration
 */
router.post(
  '/register/send-otp',
  // otpLimiter,
  validate(authValidators.sendRegistrationOTP),
  authController.sendRegistrationOTP
);

/**
 * POST /api/v1/auth/register/verify-otp
 * Verify OTP and complete registration
 */
router.post(
  '/register/verify-otp',
  validate(authValidators.verifyRegistrationOTP),
  authController.verifyRegistrationOTP
);

/**
 * POST /api/v1/auth/login/send-otp
 * Send OTP for login
 */
router.post(
  '/login/send-otp',
  otpLimiter,
  validate(authValidators.sendLoginOTP),
  authController.sendLoginOTP
);

/**
 * POST /api/v1/auth/login/verify-otp
 * Verify OTP and complete login
 */
router.post(
  '/login/verify-otp',
  validate(authValidators.verifyLoginOTP),
  authController.verifyLoginOTP
);

/**
 * POST /api/v1/auth/resend-otp
 * Resend OTP
 */
router.post(
  '/resend-otp',
  otpLimiter,
  validate(authValidators.resendOTP),
  authController.resendOTP
);

// ============================================
// PROTECTED ROUTES (Authentication required)
// ============================================

/**
 * GET /api/v1/auth/me
 * Get current user info
 */
router.get(
  '/me',
  authenticateToken,
  authController.getMe
);

module.exports = router;

