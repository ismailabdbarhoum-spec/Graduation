const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createStatisticsController(statisticsService) {
  return {
    getUsers: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getUserStats();
      res.status(200).json({ success: true, data });
    }),

    getCompanies: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getCompanyStats();
      res.status(200).json({ success: true, data });
    }),

    getMarketplace: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getMarketplaceStats();
      res.status(200).json({ success: true, data });
    }),

    getSocial: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getSocialStats();
      res.status(200).json({ success: true, data });
    }),

    getEngineers: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getEngineerStats();
      res.status(200).json({ success: true, data });
    }),

    getNotifications: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getNotificationStats();
      res.status(200).json({ success: true, data });
    }),

    getOverview: asyncHandler(async (_req, res) => {
      const data = await statisticsService.getOverview();
      res.status(200).json({ success: true, data });
    }),
  };
};
