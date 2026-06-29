const multer = require('multer');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const env = require('../../config/env');

function mongooseMessages(err) {
  const msgs = Object.values(err.errors || {})
    .map((e) => e.message)
    .filter(Boolean);
  return msgs.length ? msgs.join('. ') : 'Validation failed';
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let status = err.status || 'error';

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    status = 'fail';
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file is too large'
        : err.message || 'Upload error';
  } else if (err.code === 11000) {
    statusCode = 409;
    status = 'fail';
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
    message = `A record with this ${field} already exists`;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    status = 'fail';
    message = `Invalid ${err.path || 'identifier'}`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    status = 'fail';
    message = mongooseMessages(err);
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    status = 'fail';
    message = 'Token expired';
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    status = 'fail';
    message = 'Invalid or expired token';
  } else if (err instanceof Joi.ValidationError) {
    statusCode = 400;
    status = 'fail';
    message = err.details[0]?.message || 'Validation failed';
  }

  const validationErrors =
    err instanceof Joi.ValidationError
      ? err.details.map((d) => ({
          field: d.path?.join('.') || 'body',
          message: d.message,
        }))
      : err.errors;

  if (env.isProd && statusCode >= 500 && err.isOperational !== true) {
    message = 'Internal server error';
  }

  const response = {
    success: false,
    message,
  };

  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    response.errors = validationErrors;
  }

  if (status) {
    response.status = status;
  }

  if (err.data !== undefined) {
    response.data = err.data;
  }

  if (!env.isProd) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
