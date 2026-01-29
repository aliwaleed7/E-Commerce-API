/**
 * OTP Generator Utility
 * Generates secure random OTP codes
 */

const crypto = require('crypto');

/**
 * Generate a random OTP code
 * @param {number} length - Length of OTP (default: 6)
 * @returns {string} - Random OTP code
 */
function generateOTP(length = 6) {
  const digits = '0123456789';
  let otp = '';
  
  // Use crypto for secure random generation
  const randomBytes = crypto.randomBytes(length);
  
  for (let i = 0; i < length; i++) {
    otp += digits[randomBytes[i] % digits.length];
  }
  
  return otp;
}

/**
 * Hash OTP for secure storage
 * @param {string} otp - OTP to hash
 * @returns {string} - Hashed OTP
 */
function hashOTP(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Verify OTP against hash
 * @param {string} otp - OTP to verify
 * @param {string} hash - Stored hash
 * @returns {boolean} - True if match
 */
function verifyOTP(otp, hash) {
  return hashOTP(otp) === hash;
}

module.exports = {
  generateOTP,
  hashOTP,
  verifyOTP
};

