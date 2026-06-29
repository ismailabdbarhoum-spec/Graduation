const Joi = require('joi');

const requestEngineerUpgradeSchema = Joi.object({
  email: Joi.string().lowercase().trim().email().required(),
});

const adminEngineerUpgradeRequestIdSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

const adminListEngineerUpgradeRequestsSchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  status: Joi.string().valid('pending_review', 'approved', 'rejected'),
});

const adminRejectEngineerUpgradeSchema = Joi.object({
  reason: Joi.string().trim().max(2000).allow('', null),
});

module.exports = {
  requestEngineerUpgradeSchema,
  adminEngineerUpgradeRequestIdSchema,
  adminListEngineerUpgradeRequestsSchema,
  adminRejectEngineerUpgradeSchema,
};
