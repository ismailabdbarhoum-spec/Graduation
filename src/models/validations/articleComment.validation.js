const Joi = require('joi');

const createArticleCommentSchema = Joi.object({
  details: Joi.string().trim().min(1).max(4000).required(),
  rating: Joi.number().min(0).max(5).required(),
});

const listArticleCommentQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
});

const articleCommentParamsSchema = Joi.object({
  articleId: Joi.string().length(24).hex().required(),
  commentId: Joi.string().length(24).hex().required(),
});

module.exports = {
  createArticleCommentSchema,
  listArticleCommentQuerySchema,
  articleCommentParamsSchema,
};
