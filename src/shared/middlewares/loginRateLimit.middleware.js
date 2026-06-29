const rateLimit = require('express-rate-limit');
const env = require('../../config/env');

/**
 * Stricter limiter for POST /api/auth/login (and deprecated company login alias).
 */
const loginRateLimiter = rateLimit({
  windowMs: env.loginRateLimit.windowMs,
  max: env.loginRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, status: 'fail', message: 'Too many login attempts, please try again later' },
});

module.exports = loginRateLimiter;
