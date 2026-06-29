const express = require('express');
const notFound = require('./shared/middlewares/notFound');
const errorHandler = require('./shared/middlewares/errorHandler');
const errorLoggerMiddleware = require('./shared/middlewares/errorLogger');
const registerMiddlewares = require('./bootstrap/registerMiddlewares');
const registerRoutes = require('./bootstrap/registerRoutes');

const app = express();

registerMiddlewares(app);
registerRoutes(app);

app.use(errorLoggerMiddleware);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
