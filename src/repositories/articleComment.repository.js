const ArticleComment = require('../models/articleComment.model');

class ArticleCommentRepository {
  create(data) {
    return ArticleComment.create(data);
  }

  findById(id) {
    return ArticleComment.findById(id).lean();
  }

  paginate(filter, options) {
    return ArticleComment.paginate(filter, options);
  }

  deleteById(id) {
    return ArticleComment.findByIdAndDelete(id);
  }
}

module.exports = ArticleCommentRepository;
