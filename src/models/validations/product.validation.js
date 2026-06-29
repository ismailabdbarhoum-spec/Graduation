const Joi = require('joi');

const createProductSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),
  description: Joi.string().trim().max(5000).allow(''),
  category: Joi.string().trim().min(1).max(120).required(),
  price: Joi.number().min(0).required(),
  condition: Joi.string().valid('new', 'used', 'like_new', 'good', 'fair').required(),
  status: Joi.string().valid('draft', 'active', 'sold', 'reserved', 'hidden'),
  sellAs: Joi.string().valid('user', 'company'),
  existingImageUrls: Joi.array().items(Joi.string().uri().max(2048)).max(12),
});

const updateProductSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200),
  description: Joi.string().trim().max(5000).allow(''),
  category: Joi.string().trim().min(1).max(120),
  price: Joi.number().min(0),
  condition: Joi.string().valid('new', 'used', 'like_new', 'good', 'fair'),
  status: Joi.string().valid('draft', 'active', 'sold', 'reserved', 'hidden'),
  replaceImages: Joi.boolean(),
  imageUrls: Joi.array().items(Joi.string().uri().max(2048)),
}).min(1);

const productIdParamSchema = Joi.object({
  productId: Joi.string().length(24).hex().required(),
});

const listProductQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
  category: Joi.string().trim().max(120),
  status: Joi.string().valid('draft', 'active', 'sold', 'reserved', 'hidden'),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  listProductQuerySchema,
};
