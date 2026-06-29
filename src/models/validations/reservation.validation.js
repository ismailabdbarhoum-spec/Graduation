const Joi = require('joi');

const createReservationSchema = Joi.object({
  productId: Joi.string().length(24).hex().required(),
  expiresAt: Joi.date().iso(),
});

const updateReservationSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'accepted', 'rejected', 'cancelled', 'expired', 'completed')
    .required(),
  finalDecision: Joi.string().valid(
    'none',
    'sold_to_user',
    'declined',
    'cancelled_by_buyer',
    'cancelled_by_seller'
  ),
}).min(1);

const reservationIdParamSchema = Joi.object({
  reservationId: Joi.string().length(24).hex().required(),
});

const listReservationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});

module.exports = {
  createReservationSchema,
  updateReservationSchema,
  reservationIdParamSchema,
  listReservationQuerySchema,
};
