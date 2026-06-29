const Joi = require('joi');

const notificationIdParamSchema = Joi.object({
  notificationId: Joi.string().length(24).hex().required(),
});

const listNotificationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});

module.exports = {
  notificationIdParamSchema,
  listNotificationQuerySchema,
};
