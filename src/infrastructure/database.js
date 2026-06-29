const mongoose = require('mongoose');
const env = require('../config/env');
const logger = require('../shared/utils/logger');

const connectDB = async () => {
  try {

    console.log('MONGO URI:', env.mongoUri);
    await mongoose.connect(env.mongoUri);
    logger.info('MongoDB connected successfully');
  } catch (error) {
    logger.error('MongoDB connection failed', { message: error.message, stack: error.stack });
    process.exit(1);
  }
};

module.exports = connectDB;
