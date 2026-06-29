const express = require('express');
const userAuthRoutes = require('./user.auth.routes');
const companyAuthRoutes = require('../../routes/auth/companyAuth.routes');

/**
 * Auth module HTTP surface — mounted at /api/auth
 */
function createAuthRouter() {
  const router = express.Router();
  router.use('/', userAuthRoutes);
  router.use('/company', companyAuthRoutes);
  return router;
}

module.exports = {
  createAuthRouter,
};
