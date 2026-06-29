const Joi = require('joi');

const followeeIdParamSchema = Joi.object({
  userId: Joi.string().length(24).hex().required(),
});

const listFollowQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
});

module.exports = {
  followeeIdParamSchema,
  listFollowQuerySchema,
};
