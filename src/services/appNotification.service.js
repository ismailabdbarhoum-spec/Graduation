const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');

class AppNotificationService {
  constructor({ notificationRepository }) {
    this.notificationRepository = notificationRepository;
  }

  async listForUser(userId, query) {
    assertValidObjectId(userId);
    const { page = 1, limit = 20 } = query;
    return this.notificationRepository.paginateByUser(userId, {
      page: Number(page),
      limit: Math.min(Number(limit) || 20, 50),
      sort: { createdAt: -1 },
      lean: true,
    });
  }

  async markRead(userId, notificationId) {
    assertValidObjectId(userId);
    assertValidObjectId(notificationId);
    const doc = await this.notificationRepository.markRead(notificationId, userId);
    if (!doc) {
      throw new AppError('Notification not found', 404);
    }
    return doc;
  }

  async markAllRead(userId) {
    assertValidObjectId(userId);
    await this.notificationRepository.markAllReadForUser(userId);
    return { message: 'All notifications marked read' };
  }

  async unreadCount(userId) {
    assertValidObjectId(userId);
    const count = await this.notificationRepository.countUnread(userId);
    return { unreadCount: count };
  }
}

module.exports = AppNotificationService;
