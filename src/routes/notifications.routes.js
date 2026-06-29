const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  notificationIdParamSchema,
  listNotificationQuerySchema,
} = require('../models/validations/notification.validation');
const { authMiddleware, appNotificationService } = require('../container');
const createAppNotificationController = require('../controllers/appNotification.controller');

const router = express.Router();
const appNotificationController = createAppNotificationController(appNotificationService);

router.get(
  '/',
  authMiddleware,
  validate(listNotificationQuerySchema, 'query'),
  appNotificationController.list
);
router.get('/unread-count', authMiddleware, appNotificationController.unreadCount);
router.patch(
  '/:notificationId/read',
  authMiddleware,
  validate(notificationIdParamSchema, 'params'),
  appNotificationController.markRead
);
router.post('/read-all', authMiddleware, appNotificationController.markAllRead);

module.exports = router;
