const { NotFoundError } = require('../errors');

function notFound(req, res, next) {
  next(new NotFoundError(`Route not found: ${req.originalUrl}`));
}

module.exports = notFound;
