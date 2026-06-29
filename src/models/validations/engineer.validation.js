const Joi = require('joi');

const userProfileFields = {
  fullName: Joi.string().trim().min(2).max(200),
  birthDate: Joi.date().iso(),
  gender: Joi.string().valid('male', 'female'),
  location: Joi.string().trim().max(255).allow('', null),
  phoneWhatsapp: Joi.string().trim().max(30).allow('', null),
  email: Joi.string().trim().lowercase().email(),
};

const engineerProfileFields = {
  yearsOfExperience: Joi.number().integer().min(0).max(80),
  specialization: Joi.string().trim().max(200).allow('', null),
  bio: Joi.string().trim().max(2000).allow('', null),
  skills: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim().max(100)).max(30),
    Joi.string().trim().max(3000)
  ),
  engineerDetails: Joi.string().trim().max(5000).allow('', null),
  rating: Joi.number().min(0).max(5),
};

const createEngineerSchema = Joi.object({
  companyId: Joi.string().length(24).hex().required(),
  yearsOfExperience: engineerProfileFields.yearsOfExperience,
});

const updateEngineerSchema = Joi.object({
  ...userProfileFields,
  ...engineerProfileFields,
});

module.exports = {
  createEngineerSchema,
  updateEngineerSchema,
};
