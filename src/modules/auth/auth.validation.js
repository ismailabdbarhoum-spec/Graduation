const Joi = require('joi');

const emailValidation = Joi.string().lowercase().trim().email().required();
const passwordValidation = Joi.string().min(8).max(128).required();
const idTokenValidation = Joi.string().trim().required();

const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: emailValidation,
  location: Joi.string().max(255),
  birthDate: Joi.date().iso().required(),
  gender: Joi.string().valid('male', 'female'),
});

const assingPasswordSchema = Joi.object({
  email: emailValidation,
  password: passwordValidation,
});

const loginSchema = Joi.object({
  email: emailValidation,
  password: passwordValidation,
});

const googleLoginSchema = Joi.object({
  idToken: idTokenValidation,
});

const verifyEmailSchema = Joi.object({
  token: idTokenValidation,
  email: emailValidation,
});

const resendVerificationSchema = Joi.object({
  email: emailValidation,
});

const forgotPasswordSchema = Joi.object({
  email: emailValidation,
});

const verifyPasswordResetTokenSchema = Joi.object({
  token: idTokenValidation,
  email: emailValidation,
});

const resetPasswordSchema = Joi.object({
  password: passwordValidation,
});

const resendPasswordResetTokenSchema = Joi.object({
  email: emailValidation,
});

module.exports = {
  registerSchema,
  assingPasswordSchema,
  loginSchema,
  googleLoginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyPasswordResetTokenSchema,
  resendPasswordResetTokenSchema,
};
