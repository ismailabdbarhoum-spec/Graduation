const express = require('express');
const { authMiddleware } = require('../../container');
const { restrictTo } = require('../../middleware/roles.middleware');
const adminAccountRoutes = require('./account.routes');
const adminCompanyRoutes = require('./company.routes');
const adminEngineerUpgradeRoutes = require('./engineerUpgrade.routes');

const router = express.Router();

router.use(authMiddleware);
router.use(restrictTo('admin'));

router.use('/accounts', adminAccountRoutes);
router.use('/companies', adminCompanyRoutes);
router.use('/engineer-upgrade', adminEngineerUpgradeRoutes);

module.exports = router;
