const env = require('../../config/env');

/**
 * In production, require HTTPS for `/api/auth` routes (behind reverse proxies using `X-Forwarded-Proto`).
 */
function prodHttpsAuthMiddleware(req, res, next) {
  if (!env.isProd || !req.path.startsWith('/api/auth')) {
    return next();
  }

  const forwarded = req.headers['x-forwarded-proto'];
  const isHttps = req.secure === true || forwarded === 'https';

  if (!isHttps) {
    return res.status(403).json({
      success: false,
      status: 'fail',
      message: 'HTTPS is required for authentication endpoints',
    });
  }

  return next();
}

module.exports = prodHttpsAuthMiddleware;
