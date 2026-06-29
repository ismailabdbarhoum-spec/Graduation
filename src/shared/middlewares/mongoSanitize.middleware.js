const { sanitize } = require('express-mongo-sanitize');

/**
 * NoSQL-injection sanitization compatible with Express 5.
 * The stock middleware does `req.query = sanitized`, but `req.query` is read-only in Express 5.
 * We sanitize in place (no reassignment) where possible.
 *
 * منع حقن NoSQL — متوافق مع Express 5 حيث لا يمكن إعادة تعيين `req.query`.
 */
function mongoSanitizeMiddleware(req, res, next) {
  try {
    if (req.body && typeof req.body === 'object') {
      sanitize(req.body);
    }
  } catch {
    /* ignore */
  }

  try {
    if (req.params && typeof req.params === 'object') {
      sanitize(req.params);
    }
  } catch {
    /* ignore */
  }

  try {
    if (req.query && typeof req.query === 'object') {
      sanitize(req.query);
    }
  } catch {
    /* Express 5: query object may be sealed; list routes use Joi on query anyway */
  }

  try {
    if (req.headers && typeof req.headers === 'object') {
      sanitize(req.headers);
    }
  } catch {
    /* ignore */
  }

  next();
}

module.exports = mongoSanitizeMiddleware;
