const mongoose = require('mongoose');
const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const notificationTypes = require('../utils/notificationTypes');

class LikeService {
  constructor({
    likeRepository,
    productCommentRepository,
    articleRepository,
    notificationPushService,
  }) {
    this.likeRepository = likeRepository;
    this.productCommentRepository = productCommentRepository;
    this.articleRepository = articleRepository;
    this.notificationPushService = notificationPushService;
  }

  async _getTargetAuthor(targetType, targetId) {
    if (targetType === 'ProductComment') {
      const comment = await this.productCommentRepository.findById(targetId);
      if (!comment) {
        throw new AppError('Comment not found', 404);
      }
      return comment.authorId.toString();
    }
    if (targetType === 'Article') {
      const article = await this.articleRepository.findById(targetId);
      if (!article) {
        throw new AppError('Article not found', 404);
      }
      return article.authorId.toString();
    }
    throw new AppError('Invalid target type', 400);
  }

  async _incCount(targetType, targetId, delta) {
    const id = new mongoose.Types.ObjectId(targetId);
    if (targetType === 'ProductComment') {
      await mongoose.model('ProductComment').findByIdAndUpdate(id, { $inc: { likesCount: delta } });
    } else if (targetType === 'Article') {
      await mongoose.model('Article').findByIdAndUpdate(id, { $inc: { likesCount: delta } });
    }
  }

  async toggleLike(actorId, { targetType, targetId }) {
    assertValidObjectId(actorId);
    assertValidObjectId(targetId);

    const existing = await this.likeRepository.findOne(actorId, targetType, targetId);
    const authorId = await this._getTargetAuthor(targetType, targetId);

    if (existing) {
      await this.likeRepository.deleteOne(actorId, targetType, targetId);
      await this._incCount(targetType, targetId, -1);
      return { liked: false };
    }

    await this.likeRepository.create({
      userId: actorId,
      targetType,
      targetId,
    });
    await this._incCount(targetType, targetId, 1);

    if (authorId !== actorId) {
      await this.notificationPushService.sendNotification(authorId, {
        type: notificationTypes.NEW_LIKE,
        title: 'New like',
        body: `Your ${targetType.toLowerCase()} received a like`,
        relatedId: new mongoose.Types.ObjectId(targetId),
        relatedModel: targetType,
      });
    }

    return { liked: true };
  }
}

module.exports = LikeService;
