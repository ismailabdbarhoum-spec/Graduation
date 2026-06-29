const logger = require('../utils/logger');

function requestLoggerMiddleware(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const responseTime = Date.now() - start;
    const statusType = res.statusCode >= 200 && res.statusCode < 400 ? 'SUCCESS' : 'FAILED';

    const meta = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userId: req.user?.id || 'guest',
      userRole: req.user?.role || 'guest',
      statusCode: res.statusCode,
      statusType,
      responseTime: `${responseTime}ms`,
    };

    const logLine = `${meta.method} ${meta.url} ${meta.statusCode} (${meta.statusType}) - ${meta.responseTime} | ip=${meta.ip} user=${meta.userId} role=${meta.userRole}`;

    if (res.statusCode >= 400) {
      logger.warn(logLine);
    } else {
      logger.info(logLine);
    }
  });

  next();
}

module.exports = requestLoggerMiddleware;
