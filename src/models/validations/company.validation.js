const Joi = require('joi');

const createCompanySchema = Joi.object({
  ownerName: Joi.string().trim().min(2).max(200).required(),
  address: Joi.string().trim().max(500).allow('', null),
  phone: Joi.string().trim().max(40).allow('', null),
  description: Joi.string().trim().max(2000).allow('', null),
  dateOfEstablishment: Joi.date().iso().max('now').required(),
});

const updateCompanySchema = Joi.object({
  ownerName: Joi.string().trim().min(2).max(200),
  address: Joi.string().trim().max(500).allow('', null),
  phone: Joi.string().trim().max(40).allow('', null),
  description: Joi.string().trim().max(2000).allow('', null),
  dateOfEstablishment: Joi.date().iso().max('now'),
  subscription: Joi.object({
    plan: Joi.string().trim().max(64),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
  }),
}).min(1);

const companyIdParamSchema = Joi.object({
  companyId: Joi.string().length(24).hex().required(),
});

const listQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});

module.exports = {
  createCompanySchema,
  updateCompanySchema,
  companyIdParamSchema,
  listQuerySchema,
};
