const env = require('./src/config/env');
const connectDB = require('./src/infrastructure/database');
const app = require('./src/app');
const logger = require('./src/utils/logger');

const startServer = async () => {
  await connectDB();
  require('./src/infrastructure/firebase').initFirebase();

  const server = app.listen(env.port, () => {

    if (env.nodeEnv === 'development') {
      logger.info(`Server running on http://localhost:${env.port} in ${env.nodeEnv} mode`); 
    } else {
      logger.info(`Server running on https://back-end-graduation-project-production.up.railway.app in ${env.nodeEnv} mode`);
    }
  });

  process.on('unhandledRejection', (error) => {
    logger.error('Unhandled Rejection', error);
    server.close(() => process.exit(1));
  });
};

startServer();