const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitizeMiddleware = require('../shared/middlewares/mongoSanitize.middleware');
const requestLoggerMiddleware = require('../shared/middlewares/requestLogger');
const { createMaintenanceMiddleware } = require('../shared/middlewares/maintenance.middleware');
const prodHttpsAuthMiddleware = require('../shared/middlewares/prodHttpsAuth.middleware');

/**
 * @param {import('express').Express} app
 */
function registerMiddlewares(app) {
  app.set('trust proxy', 1);

  const staticPublicDir = path.join(__dirname, '..', '..', 'public', 'static');
  app.use('/static', express.static(staticPublicDir));

  app.use(cors());
  app.use(cookieParser());
  app.use(express.json());
  app.use(mongoSanitizeMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(prodHttpsAuthMiddleware);
  app.use(createMaintenanceMiddleware());
}

module.exports = registerMiddlewares;
