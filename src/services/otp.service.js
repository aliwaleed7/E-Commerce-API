/**
 * OTP Service
 * Handles OTP generation, storage, verification, and rate limiting using Redis
 */

const redisClient = require('../config/redis');
const { generateOTP, hashOTP, verifyOTP } = require('../utils/otp-generator');

class OTPService {
  constructor() {
    this.OTP_EXPIRY = parseInt(process.env.OTP_EXPIRY_MINUTES ) * 60; // 5 minutes in seconds
    this.MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS );
    this.RATE_LIMIT_WINDOW = 3600; // 1 hour in seconds
    this.MAX_OTP_PER_HOUR = parseInt(process.env.OTP_RATE_LIMIT_PER_HOUR );
  }

  /**
   * Generate Redis keys
   */
  _getOTPKey(phone, purpose) {
    return `otp:${purpose}:${phone}`;
  }

  _getAttemptsKey(phone, purpose) {
    return `otp:attempts:${phone}:${purpose}`;
  }

  _getRateLimitKey(phone) {
    return `otp:ratelimit:${phone}`;
  }

  _getVerifiedKey(phone) {
    return `otp:verified:${phone}`;
  }

  /**
   * Check rate limit for phone number
   */
  async checkRateLimit(phone) {
    const key = this._getRateLimitKey(phone);
    const count = await redisClient.get(key);
    
    if (count && parseInt(count) >= this.MAX_OTP_PER_HOUR) {
      const ttl = await redisClient.ttl(key);
      return {
        allowed: false,
        remainingTime: ttl
      };
    }
    
    return { allowed: true };
  }

  /**
   * Increment rate limit counter
   */
  async incrementRateLimit(phone) {
    const key = this._getRateLimitKey(phone);
    const count = await redisClient.incr(key);
    
    if (count === 1) {
      // First request, set expiry
      await redisClient.expire(key, this.RATE_LIMIT_WINDOW);
    }
    
    return count;
  }

  /**
   * Generate and store OTP
   */
  async generateAndStoreOTP(phone, purpose = 'register') {
    // Check rate limit - DISABLED for registration
    const rateLimit = await this.checkRateLimit(phone);
    if (!rateLimit.allowed) {
      throw new Error(`Too many OTP requests. Please try again in ${Math.ceil(rateLimit.remainingTime / 60)} minutes.`);
    }

    // Generate OTP
    const otp = generateOTP(6);
    const hashedOTP = hashOTP(otp);

    // Store hashed OTP in Redis with expiry
    const otpKey = this._getOTPKey(phone, purpose);
    await redisClient.setEx(otpKey, this.OTP_EXPIRY, hashedOTP);

    // Increment rate limit - DISABLED for registration
    await this.incrementRateLimit(phone);

    // Reset attempts counter
    const attemptsKey = this._getAttemptsKey(phone, purpose);
    await redisClient.del(attemptsKey);

    return {
      otp,
      expiresIn: this.OTP_EXPIRY
    };
  }

  /**
   * Verify OTP
   */
  async verifyOTP(phone, otp, purpose = 'register') {
    const otpKey = this._getOTPKey(phone, purpose);
    const attemptsKey = this._getAttemptsKey(phone, purpose);

    // Get stored OTP hash
    const storedHash = await redisClient.get(otpKey);
    
    if (!storedHash) {
      throw new Error('OTP expired or not found. Please request a new OTP.');
    }

    // Check attempts
    const attempts = await redisClient.incr(attemptsKey);
    
    if (attempts === 1) {
      // First attempt, set expiry same as OTP
      const ttl = await redisClient.ttl(otpKey);
      await redisClient.expire(attemptsKey, ttl);
    }

    if (attempts > this.MAX_ATTEMPTS) {
      // Too many attempts, delete OTP
      await redisClient.del(otpKey);
      await redisClient.del(attemptsKey);
      throw new Error('Too many failed attempts. Please request a new OTP.');
    }

    // Verify OTP
    const isValid = verifyOTP(otp, storedHash);
    
    if (!isValid) {
      const remainingAttempts = this.MAX_ATTEMPTS - attempts;
      throw new Error(`Invalid OTP. ${remainingAttempts} attempt(s) remaining.`);
    }

    // OTP is valid - delete it and attempts counter
    await redisClient.del(otpKey);
    await redisClient.del(attemptsKey);

    // Mark phone as verified temporarily (10 minutes grace period)
    const verifiedKey = this._getVerifiedKey(phone);
    await redisClient.setEx(verifiedKey, 600, 'true');

    return true;
  }

  /**
   * Check if phone was recently verified
   */
  async isPhoneVerified(phone) {
    const verifiedKey = this._getVerifiedKey(phone);
    const verified = await redisClient.get(verifiedKey);
    return verified === 'true';
  }

  /**
   * Resend OTP (same as generate but checks if previous OTP still exists)
   */
  async resendOTP(phone, purpose = 'register') {
    const otpKey = this._getOTPKey(phone, purpose);
    const existingOTP = await redisClient.get(otpKey);
    
    if (existingOTP) {
      const ttl = await redisClient.ttl(otpKey);
      if (ttl > 240) { // More than 4 minutes left
        throw new Error(`Please wait ${Math.ceil(ttl / 60)} minutes before requesting a new OTP.`);
      }
    }

    return this.generateAndStoreOTP(phone, purpose);
  }

  /**
   * Get remaining attempts
   */
  async getRemainingAttempts(phone, purpose = 'register') {
    const attemptsKey = this._getAttemptsKey(phone, purpose);
    const attempts = await redisClient.get(attemptsKey);
    return this.MAX_ATTEMPTS - (attempts ? parseInt(attempts) : 0);
  }
}

module.exports = new OTPService();

