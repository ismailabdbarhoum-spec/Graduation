const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const resolveSellerUserId = require('../utils/resolveSellerUserId');
const notificationTypes = require('../utils/notificationTypes');

class ProductCommentService {
  constructor({
    productCommentRepository,
    productRepository,
    companyRepository,
    notificationPushService,
    userRepository,
  }) {
    this.productCommentRepository = productCommentRepository;
    this.productRepository = productRepository;
    this.companyRepository = companyRepository;
    this.notificationPushService = notificationPushService;
    this.userRepository = userRepository;
  }

  async _enrichCommentsWithUserName(comments) {
    if (!comments.length) {
      return comments;
    }

    const authorIds = [...new Set(comments.map((comment) => String(comment.authorId)))];
    const users = await this.userRepository.findSummariesByIds(authorIds);
    const userById = new Map(users.map((user) => [String(user._id), user]));

    return comments.map((comment) => ({
      ...comment,
      userName: userById.get(String(comment.authorId))?.fullName ?? null,
    }));
  }

  async _enrichCommentWithUserName(comment) {
    const [enriched] = await this._enrichCommentsWithUserName([comment]);
    return enriched;
  }

  async _enrichPaginatedCommentsWithUserName(result) {
    return {
      ...result,
      docs: await this._enrichCommentsWithUserName(result.docs),
    };
  }

  async createComment(actorId, productId, payload) {
    assertValidObjectId(actorId);
    assertValidObjectId(productId);

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const comment = await this.productCommentRepository.create({
      productId,
      authorId: actorId,
      details: payload.details,
    });

    await this.productRepository.incrementCommentsCount(productId, 1);

    const plain = comment.toObject ? comment.toObject() : comment;
    const sellerUserId = await resolveSellerUserId(product, this.companyRepository);

    if (sellerUserId && sellerUserId !== actorId) {
      await this.notificationPushService.sendNotification(sellerUserId, {
        type: notificationTypes.NEW_PRODUCT_COMMENT,
        title: 'New comment on your product',
        body: payload.details.slice(0, 140),
        relatedId: plain._id,
        relatedModel: 'ProductComment',
      });
    }

    return this._enrichCommentWithUserName(plain);
  }

  async listForProduct(productId, query) {
    assertValidObjectId(productId);

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const { page = 1, limit = 20 } = query;

    const result = await this.productCommentRepository.paginate(
      { productId },
      {
        page: Number(page),
        limit: Math.min(Number(limit) || 20, 100),
        sort: { createdAt: 1 },
        lean: true,
      }
    );

    return this._enrichPaginatedCommentsWithUserName(result);
  }

  async deleteComment(actorId, actorRole, productId, commentId) {
    assertValidObjectId(actorId);
    assertValidObjectId(productId);
    assertValidObjectId(commentId);

    const comment = await this.productCommentRepository.findById(commentId);
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }
    if (comment.productId.toString() !== productId) {
      throw new AppError('Comment does not belong to this product', 400);
    }
    const isAuthor = comment.authorId.toString() === actorId;
    const isAdmin = actorRole === 'admin';
    if (!isAuthor && !isAdmin) {
      throw new AppError('Forbidden', 403);
    }

    await this.productCommentRepository.deleteById(commentId);
    await this.productRepository.incrementCommentsCount(productId, -1);

    return { message: 'Comment deleted' };
  }
}

module.exports = ProductCommentService;
