const Joi = require('joi');

const createProductCommentSchema = Joi.object({
  details: Joi.string().trim().min(1).max(4000).required(),
});

const listProductCommentQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
});

const productCommentParamsSchema = Joi.object({
  productId: Joi.string().length(24).hex().required(),
  commentId: Joi.string().length(24).hex().required(),
});

module.exports = {
  createProductCommentSchema,
  listProductCommentQuerySchema,
  productCommentParamsSchema,
};
