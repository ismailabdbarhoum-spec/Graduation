const ProductComment = require('../models/productComment.model');

class ProductCommentRepository {
  create(data) {
    return ProductComment.create(data);
  }

  findById(id) {
    return ProductComment.findById(id).lean();
  }

  paginate(filter, options) {
    return ProductComment.paginate(filter, options);
  }

  deleteById(id) {
    return ProductComment.findByIdAndDelete(id);
  }

  deleteByProductId(productId) {
    return ProductComment.deleteMany({ productId });
  }
}

module.exports = ProductCommentRepository;
