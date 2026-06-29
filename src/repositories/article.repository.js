const Article = require('../models/article.model');

class ArticleRepository {
  create(data) {
    return Article.create(data);
  }

  findById(id) {
    return Article.findById(id).lean();
  }

  updateById(id, data) {
    return Article.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  incrementCommentsCount(id, delta = 1) {
    return Article.findByIdAndUpdate(id, { $inc: { commentsCount: delta } }, { new: true }).lean();
  }

  paginate(filter, options) {
    return Article.paginate(filter, options);
  }

  deleteById(id) {
    return Article.findByIdAndDelete(id);
  }
}

module.exports = ArticleRepository;
