const AppError = require('../utils/appError');

/**
 * Persist in-app notifications and send FCM when token exists.
 * Failure to push must never block saving the notification document.
 *
 * حفظ إشعارات التطبيق وإرسال FCM عند توفر التوكن — فشل الإرسال لا يمنع الحفظ.
 */
class NotificationPushService {
  constructor({ userRepository, notificationRepository, getMessaging }) {
    this.userRepository = userRepository;
    this.notificationRepository = notificationRepository;
    this.getMessaging = getMessaging;
  }

  /**
   * Persist one notification row and best-effort FCM delivery.
   * دائماً يحفظ في MongoDB؛ الإرسال عبر FCM لا يوقف العملية عند الفشل.
   *
   * @param {string} userId — recipient / معرف المستلم
   * @param {{ type: string, title: string, body?: string, relatedId: import('mongoose').Types.ObjectId, relatedModel: string }} payload
   */
  async sendNotification(userId, { type, title, body = '', relatedId, relatedModel }) {
    if (!relatedId || !relatedModel || !type) {
      throw new AppError('Invalid notification payload', 400);
    }

    const messaging = typeof this.getMessaging === 'function' ? this.getMessaging() : null;

    if (messaging) {
      try {
        const user = await this.userRepository.findByIdWithFcmToken(userId);
        if (user?.fcmToken) {
          await messaging.send({
            token: user.fcmToken,
            notification: { title, body: body || '' },
            data: {
              type: String(type),
              relatedId: relatedId.toString(),
            },
          });
        }
      } catch {
        // invalid or expired token — continue to persist notification / تجاهل فشل FCM
      }
    }

    const doc = await this.notificationRepository.createDoc({
      userId,
      relatedId,
      relatedModel,
      type,
      title,
      body: body || '',
    });

    return doc;
  }
}

module.exports = NotificationPushService;
