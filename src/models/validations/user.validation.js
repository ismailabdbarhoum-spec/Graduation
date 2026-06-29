const Joi = require('joi');

const updateMeSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(200),
  birthDate: Joi.date().iso(),
  gender: Joi.string().valid('male', 'female'),
  location: Joi.string().trim().max(255).allow('', null),
  phoneWhatsapp: Joi.string().trim().max(30).allow('', null),
  email: Joi.string().trim().lowercase().email(),
  permissions: Joi.array().items(Joi.string().trim().max(80)).max(50),
  adminNotes: Joi.string().trim().max(2000).allow('', null),
}).min(1);

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().min(8).max(128).required(),
  newPassword: Joi.string().min(8).max(128).required(),
});

const fcmTokenSchema = Joi.object({
  fcmToken: Joi.string().trim().max(2048).allow(null, ''),
});

const adminAccountUserIdSchema = Joi.object({
  userId: Joi.string().length(24).hex().required(),
});

const adminUpgradeToEngineerSchema = Joi.object({
  companyId: Joi.string().length(24).hex().required(),
  yearsOfExperience: Joi.number().integer().min(0).max(80),
  certificate: Joi.string().trim().max(500).allow('', null),
});

const adminChangeRoleSchema = Joi.object({
  role: Joi.string().valid('user', 'engineer', 'admin').required(),
  companyId: Joi.when('role', {
    is: 'engineer',
    then: Joi.string().length(24).hex().required(),
    otherwise: Joi.forbidden(),
  }),
  yearsOfExperience: Joi.when('role', {
    is: 'engineer',
    then: Joi.number().integer().min(0).max(80),
    otherwise: Joi.forbidden(),
  }),
  certificate: Joi.when('role', {
    is: 'engineer',
    then: Joi.string().trim().max(500).allow('', null),
    otherwise: Joi.forbidden(),
  }),
});

const adminAccountsListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
  role: Joi.string().valid('user', 'engineer', 'company', 'admin'),
  accountStatus: Joi.string().valid('active', 'suspended'),
  email: Joi.string().trim().lowercase().max(255).empty(''),
});

module.exports = {
  updateMeSchema,
  changePasswordSchema,
  fcmTokenSchema,
  adminAccountUserIdSchema,
  adminUpgradeToEngineerSchema,
  adminChangeRoleSchema,
  adminAccountsListQuerySchema,
};
