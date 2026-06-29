const fs = require('fs');
const path = require('path');
const env = require('../../config/env');

const MAINTENANCE_HTML_PATH = path.join(__dirname, '../../views/maintenance.html');

let cachedHtml = null;

function getMaintenanceHtml() {
  if (cachedHtml === null) {
    cachedHtml = fs.readFileSync(MAINTENANCE_HTML_PATH, 'utf8');
  }
  return cachedHtml;
}

/**
 * Full-site maintenance gate. Enable with `MAINTENANCE_MODE=true` in the environment.
 * Optional bypass list: `MAINTENANCE_ALLOWED_PATHS=/health,/api-docs` (comma-separated).
 */
function createMaintenanceMiddleware(options = {}) {
  const enabled = options.enabled ?? env.maintenanceMode;
  const allowedPaths = new Set(options.allowedPaths ?? env.maintenanceAllowedPaths);

  return function maintenanceMiddleware(req, res, next) {
    if (!enabled) {
      return next();
    }
    if (allowedPaths.has(req.path)) {
      return next();
    }
    return res.status(503).type('html').set('Cache-Control', 'no-store').send(getMaintenanceHtml());
  };
}

module.exports = {
  createMaintenanceMiddleware,
  getMaintenanceHtml,
};
