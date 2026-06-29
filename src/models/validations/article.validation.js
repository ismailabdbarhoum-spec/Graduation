const Joi = require('joi');

const createArticleSchema = Joi.object({
  title: Joi.string().trim().max(300).allow(''),
  data: Joi.object().default({}),
});

const updateArticleSchema = Joi.object({
  title: Joi.string().trim().max(300).allow(''),
  data: Joi.object(),
}).min(1);

const articleIdParamSchema = Joi.object({
  articleId: Joi.string().length(24).hex().required(),
});

const listArticleQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
  authorId: Joi.string().length(24).hex(),
});

module.exports = {
  createArticleSchema,
  updateArticleSchema,
  articleIdParamSchema,
  listArticleQuerySchema,
};
