const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');

class ArticleService {
  constructor({ articleRepository, cloudinaryStorageService }) {
    this.articleRepository = articleRepository;
    this.cloudinaryStorageService = cloudinaryStorageService;
  }

  async createArticle(actorId, payload) {
    assertValidObjectId(actorId);
    const article = await this.articleRepository.create({
      authorId: actorId,
      title: payload.title || '',
      data: payload.data || {},
    });
    return article.toObject ? article.toObject() : article;
  }

  async getById(id) {
    assertValidObjectId(id);
    const article = await this.articleRepository.findById(id);
    if (!article) {
      throw new AppError('Article not found', 404);
    }
    return article;
  }

  async listArticles(query) {
    const { page = 1, limit = 10, authorId } = query;
    const filter = {};
    if (authorId) {
      assertValidObjectId(authorId);
      filter.authorId = authorId;
    }
    return this.articleRepository.paginate(filter, {
      page: Number(page),
      limit: Math.min(Number(limit) || 10, 50),
      sort: { createdAt: -1 },
      lean: true,
    });
  }

  async updateArticle(actorId, articleId, payload) {
    assertValidObjectId(actorId);
    assertValidObjectId(articleId);
    const article = await this.articleRepository.findById(articleId);
    if (!article) {
      throw new AppError('Article not found', 404);
    }
    /*if (article.authorId.toString() !== actorId) {
      throw new AppError('Forbidden', 403);
    }*/
    return this.articleRepository.updateById(articleId, {
      title: payload.title !== undefined ? payload.title : article.title,
      data: payload.data !== undefined ? { ...article.data, ...payload.data } : article.data,
    });
  }

  async deleteArticle(actorId, articleId) {
    assertValidObjectId(actorId);
    assertValidObjectId(articleId);
    const article = await this.articleRepository.findById(articleId);
    if (!article) {
      throw new AppError('Article not found', 404);
    }
    if (article.authorId.toString() !== actorId) {
      throw new AppError('Forbidden', 403);
    }

    const coverUrl = article.data && article.data.coverUrl;
    if (typeof coverUrl === 'string' && coverUrl) {
      await this.cloudinaryStorageService.destroyByUrl(coverUrl);
    }

    await this.articleRepository.deleteById(articleId);
    return { message: 'Article deleted' };
  }

  async uploadCover(actorId, articleId, file) {
    assertValidObjectId(actorId);
    assertValidObjectId(articleId);

    const article = await this.articleRepository.findById(articleId);
    if (!article) {
      throw new AppError('Article not found', 404);
    }
    if (article.authorId.toString() !== actorId) {
      throw new AppError('Forbidden', 403);
    }
    if (!file?.buffer) {
      throw new AppError('Image file is required', 400);
    }

    const prevCover = article.data?.coverUrl;
    if (typeof prevCover === 'string' && prevCover) {
      await this.cloudinaryStorageService.destroyByUrl(prevCover);
    }

    const { url } = await this.cloudinaryStorageService.uploadImageBuffer(file.buffer, {
      folder: 'articles',
    });

    const nextData = {
      ...(article.data || {}),
      coverUrl: url,
    };

    return this.articleRepository.updateById(articleId, { data: nextData });
  }
}

module.exports = ArticleService;
