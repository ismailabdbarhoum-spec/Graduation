const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const notificationTypes = require('../utils/notificationTypes');

class ArticleCommentService {
  constructor({ articleCommentRepository, articleRepository, notificationPushService }) {
    this.articleCommentRepository = articleCommentRepository;
    this.articleRepository = articleRepository;
    this.notificationPushService = notificationPushService;
  }

  _assertEngineer(actorRole) {
    if (actorRole !== 'engineer' && actorRole !== 'admin') {
      throw new AppError('Only engineers can comment on articles', 403);
    }
  }

  async createComment(actorId, actorRole, articleId, payload) {
    this._assertEngineer(actorRole);
    assertValidObjectId(actorId);
    assertValidObjectId(articleId);

    const article = await this.articleRepository.findById(articleId);
    if (!article) {
      throw new AppError('Article not found', 404);
    }

    const comment = await this.articleCommentRepository.create({
      articleId,
      authorId: actorId,
      details: payload.details,
      rating: payload.rating,
    });

    await this.articleRepository.incrementCommentsCount(articleId, 1);

    const plain = comment.toObject ? comment.toObject() : comment;

    if (article.authorId.toString() !== actorId) {
      await this.notificationPushService.sendNotification(article.authorId.toString(), {
        type: notificationTypes.NEW_ARTICLE_COMMENT,
        title: 'New comment on your article',
        body: payload.details.slice(0, 140),
        relatedId: plain._id,
        relatedModel: 'ArticleComment',
      });
    }

    return plain;
  }

  async listForArticle(articleId, query) {
    assertValidObjectId(articleId);

    const article = await this.articleRepository.findById(articleId);
    if (!article) {
      throw new AppError('Article not found', 404);
    }

    const { page = 1, limit = 20 } = query;

    return this.articleCommentRepository.paginate(
      { articleId },
      {
        page: Number(page),
        limit: Math.min(Number(limit) || 20, 100),
        sort: { createdAt: 1 },
        lean: true,
      }
    );
  }

  async deleteComment(actorId, actorRole, articleId, commentId) {
    assertValidObjectId(actorId);
    assertValidObjectId(articleId);
    assertValidObjectId(commentId);

    const comment = await this.articleCommentRepository.findById(commentId);
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }
    if (comment.articleId.toString() !== articleId) {
      throw new AppError('Comment does not belong to this article', 400);
    }
    const isAuthor = comment.authorId.toString() === actorId;
    const isAdmin = actorRole === 'admin';
    if (!isAuthor && !isAdmin) {
      throw new AppError('Forbidden', 403);
    }

    await this.articleCommentRepository.deleteById(commentId);
    await this.articleRepository.incrementCommentsCount(articleId, -1);

    return { message: 'Comment deleted' };
  }
}

module.exports = ArticleCommentService;
