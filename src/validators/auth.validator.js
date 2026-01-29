/**
 * Auth Validators
 * Request validation schemas using Joi
 */

const Joi = require("joi");

// Phone number validation (Iraq format)
const phoneSchema = Joi.string()
  .pattern(/^(\+964|964)?[0-9]{10}$/)
  .required()
  .messages({
    "string.pattern.base":
      "Invalid phone number format. Expected: +964xxxxxxxxxx or 07xxxxxxxxxx",
    "any.required": "Phone number is required",
  });

// OTP validation
const otpSchema = Joi.string()
  .length(6)
  .pattern(/^[0-9]+$/)
  .required()
  .messages({
    "string.length": "OTP must be 6 digits",
    "string.pattern.base": "OTP must contain only numbers",
    "any.required": "OTP is required",
  });

// Name validation
const nameSchema = Joi.string().min(2).max(100).required().messages({
  "string.min": "Name must be at least 2 characters",
  "string.max": "Name must not exceed 100 characters",
  "any.required": "Name is required",
});

// Email validation (optional)
const emailSchema = Joi.string().email().optional().allow(null, "").messages({
  "string.email": "Invalid email format",
});

// Validators
const authValidators = {
  // Send registration OTP
  sendRegistrationOTP: Joi.object({
    phone_number: phoneSchema,
    country_code: Joi.string().default("+964"),
  }),

  // Verify registration OTP
  verifyRegistrationOTP: Joi.object({
    phone_number: phoneSchema,
    otp: otpSchema,
    name: nameSchema,
    email: emailSchema,
  }),

  // Send login OTP
  sendLoginOTP: Joi.object({
    phone_number: phoneSchema,
    country_code: Joi.string().default("+964"),
  }),

  // Verify login OTP
  verifyLoginOTP: Joi.object({
    phone_number: phoneSchema,
    otp: otpSchema,
  }),

  // Resend OTP
  resendOTP: Joi.object({
    phone_number: phoneSchema,
    purpose: Joi.string().valid("register", "login").default("register"),
  }),
};

/**
 * Validation middleware
 */
function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors,
      });
    }

    req.validatedData = value;
    next();
  };
}

module.exports = {
  authValidators,
  validate,
};
