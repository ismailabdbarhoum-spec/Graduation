const logger = require('../utils/logger');

function errorLogger(err, req, res, next) {
  const meta = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?.id || 'guest',
    userRole: req.user?.role || 'guest',
  };

  logger.error(
    `${meta.method} ${meta.url} | ip=${meta.ip} user=${meta.userId} role=${meta.userRole} | ${err.message}`,
    { stack: err.stack },
  );

  next(err);
}

module.exports = errorLogger;
