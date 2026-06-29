const Joi = require('joi');

const toggleLikeSchema = Joi.object({
  targetType: Joi.string().valid('Article', 'ProductComment').required(),
  targetId: Joi.string().length(24).hex().required(),
});

module.exports = {
  toggleLikeSchema,
};
