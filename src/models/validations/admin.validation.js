const Joi = require('joi');

const updateAdminProfileSchema = Joi.object({
  permissions: Joi.array().items(Joi.string().trim().max(80)).max(50),
  adminNotes: Joi.string().trim().max(2000).allow('', null),
});

module.exports = {
  updateAdminProfileSchema,
};
