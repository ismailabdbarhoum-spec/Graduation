const rateLimit = require('express-rate-limit');
const env = require('../../config/env');

/**
 * Strict limiter for authentication routes (login, register, password flows).
 * / محدد معدل لمسارات المصادقة.
 */
const authRateLimiter = rateLimit({
  windowMs: env.authRateLimit.windowMs,
  max: env.authRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, status: 'fail', message: 'Too many requests, please try again later' },
});

module.exports = authRateLimiter;
