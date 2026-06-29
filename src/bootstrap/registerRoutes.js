const swaggerUi = require('swagger-ui-express');
const { loadSwaggerDocument } = require('../config/swagger');
const authRateLimiter = require('../shared/middlewares/authRateLimit.middleware');
const { createAuthRouter } = require('../modules/auth');
const authRoutes = createAuthRouter();
const adminRoutes = require('../routes/admin');
const userRoutes = require('../routes/user.routes');
const followRoutes = require('../routes/follow.routes');
const companyRoutes = require('../routes/company.routes');
const engineerRoutes = require('../routes/engineer.routes');
const productRoutes = require('../routes/product.routes');
const likeRoutes = require('../routes/like.routes');
const reservationRoutes = require('../routes/reservation.routes');
const articleRoutes = require('../routes/article.routes');
const notificationsRoutes = require('../routes/notifications.routes');
const dashRoutes = require('../routes/dash.routes');
const WeatherService = require('../services/weather.service');
const env = require('../config/env');

const swaggerDocument = loadSwaggerDocument();
const weatherService = new WeatherService({ weatherApiKey: env.weatherApiKey });

/**
 * @param {import('express').Express} app
 */
function registerRoutes(app) {

  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, {
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        tryItOutEnabled: true,
        filter: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
      customSiteTitle: 'SunGate API — Swagger UI',
      customCss:
        '.swagger-ui .topbar .download-url-wrapper { display: none }\n.swagger-ui code { word-break: break-word; }\n',
    })
  );

  app.get('/openapi.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.json(swaggerDocument);
  });

  app.get('/weather', (req, res, next) => weatherService.getWeather(req, res, next));

  app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, message: 'API is healthy' });
  });

  app.use('/api/auth', authRateLimiter, authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/users', followRoutes);
  app.use('/api/companies', companyRoutes);
  app.use('/api/engineers', engineerRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/likes', likeRoutes);
  app.use('/api/reservations', reservationRoutes);
  app.use('/api/articles', articleRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/dash', dashRoutes);
}

module.exports = registerRoutes;
