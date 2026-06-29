const Joi = require('joi');

const emailValidation = Joi.string().lowercase().trim().email().required();

const strongPasswordValidation = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
  .message(
    'Password must be 8–128 characters and include uppercase, lowercase, number, and special character'
  )
  .required();

const companySendOtpSchema = Joi.object({
  email: emailValidation,
});
 

const companyVerifyOtpSchema = Joi.object({
  email: emailValidation,
  otp: Joi.string()
    .trim()
    .length(6)
    .pattern(/^\d+$/)
    .required(),
});

const companyRegisterSchema = Joi.object({
  registrationToken: Joi.string().trim().min(10).required(),
  companyName: Joi.string().trim().min(2).max(300).required(),
  ownerName: Joi.string().trim().min(2).max(200).required(),
  email: emailValidation,
  location: Joi.string().trim().min(2).max(500).allow('', null),
  dateOfEstablishment: Joi.date().iso().max('now').required(),
  acceptPrivacyPolicy: Joi.any()
    .custom((v, helpers) => {
      const ok =
        v === true ||
        v === 1 ||
        v === '1' ||
        v === 'true' ||
        v === 'on' ||
        v === 'yes';
      if (!ok) {
        return helpers.error('any.invalid');
      }
      return v;
    })
    .required()
    .messages({ 'any.invalid': 'You must accept the privacy policy and registration instructions' }),
  password: strongPasswordValidation,
});

const companyLoginSchema = Joi.object({
  email: emailValidation,
  password: Joi.string().min(8).max(128).required(),
});

const adminCompanyRequestIdSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

const adminListCompanyRequestsSchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  status: Joi.string().valid(
    'pending_review',
    'approved',
    'rejected',
    'payment_pending',
    'active'
  ),
});

const adminRejectCompanySchema = Joi.object({
  reason: Joi.string().trim().max(2000).allow('', null),
});

const adminConfirmPaymentSchema = Joi.object({
  plan: Joi.string().valid('free', 'monthly').required(),
});

module.exports = {
  companySendOtpSchema,
  companyVerifyOtpSchema,
  companyRegisterSchema,
  companyLoginSchema,
  adminCompanyRequestIdSchema,
  adminListCompanyRequestsSchema,
  adminRejectCompanySchema,
  adminConfirmPaymentSchema,
};
