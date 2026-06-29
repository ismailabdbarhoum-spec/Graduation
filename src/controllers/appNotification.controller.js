const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createAppNotificationController(appNotificationService) {
  return {
    list: asyncHandler(async (req, res) => {
      const data = await appNotificationService.listForUser(req.user.id, req.query);
      res.status(200).json({ success: true, data });
    }),

    markRead: asyncHandler(async (req, res) => {
      const data = await appNotificationService.markRead(req.user.id, req.params.notificationId);
      res.status(200).json({ success: true, data });
    }),

    markAllRead: asyncHandler(async (req, res) => {
      const data = await appNotificationService.markAllRead(req.user.id);
      res.status(200).json({ success: true, data });
    }),

    unreadCount: asyncHandler(async (req, res) => {
      const data = await appNotificationService.unreadCount(req.user.id);
      res.status(200).json({ success: true, data });
    }),
  };
};
