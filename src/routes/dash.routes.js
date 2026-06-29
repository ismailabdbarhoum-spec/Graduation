const express = require('express');
const { authMiddleware, statisticsService } = require('../container');
const { restrictTo } = require('../middleware/roles.middleware');
const createStatisticsController = require('../controllers/statistics.controller');

const router = express.Router();

router.use(authMiddleware);
router.use(restrictTo('admin'));

const statisticsController = createStatisticsController(statisticsService);

router.get('/statistics/overview', statisticsController.getOverview);
router.get('/statistics/users', statisticsController.getUsers);
router.get('/statistics/companies', statisticsController.getCompanies);
router.get('/statistics/marketplace', statisticsController.getMarketplace);
router.get('/statistics/social', statisticsController.getSocial);
router.get('/statistics/engineers', statisticsController.getEngineers);
router.get('/statistics/notifications', statisticsController.getNotifications);

module.exports = router;
