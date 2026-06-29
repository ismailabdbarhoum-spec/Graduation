const normalizeProfilePayload = require('../shared/utils/normalizeProfilePayload');

function normalizeProfilePayloadMiddleware(req, _res, next) {
  req.body = normalizeProfilePayload(req.body);
  next();
}

module.exports = normalizeProfilePayloadMiddleware;
