const Notification = require('../models/notification.model');

class NotificationRepository {
  createDoc(payload) {
    return Notification.create(payload);
  }

  paginateByUser(userId, options) {
    return Notification.paginate({ userId }, options);
  }

  findByIdForUser(id, userId) {
    return Notification.findOne({ _id: id, userId }).lean();
  }

  markRead(id, userId) {
    return Notification.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true },
      { new: true, runValidators: true }
    ).lean();
  }

  markAllReadForUser(userId) {
    return Notification.updateMany({ userId, isRead: false }, { isRead: true });
  }

  countUnread(userId) {
    return Notification.countDocuments({ userId, isRead: false });
  }
}

module.exports = NotificationRepository;
