const Joi = require('joi');
const { BadRequestError } = require('../errors');

const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
});

function validate(schema, property = 'body') {
  return function validateMiddleware(req, res, next) {
    const { error } = schema.validate(req[property], { abortEarly: true });
    if (error) {
      return next(new BadRequestError(error.details[0].message));
    }
    next();
  };
}

module.exports = {
  validate,
  HTTP_STATUS,
};
