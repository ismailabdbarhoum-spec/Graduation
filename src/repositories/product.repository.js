const Product = require('../models/product.model');

class ProductRepository {
  create(data) {
    return Product.create(data);
  }

  findById(id) {
    return Product.findById(id).lean();
  }

  findByIdDoc(id) {
    return Product.findById(id);
  }

  updateById(id, data) {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  incrementCommentsCount(id, delta = 1) {
    return Product.findByIdAndUpdate(id, { $inc: { commentsCount: delta } }, { new: true }).lean();
  }

  paginate(filter, options) {
    return Product.paginate(filter, options);
  }

  deleteById(id) {
    return Product.findByIdAndDelete(id);
  }

  countByUserOwner(userId) {
    return Product.countDocuments({ ownerModel: 'User', ownerId: userId });
  }

  countByCompanyOwner(companyId) {
    return Product.countDocuments({ ownerModel: 'Company', ownerId: companyId });
  }

  findByCompanyId(companyId) {
    return Product.find({ ownerModel: 'Company', ownerId: companyId })
      .sort({ createdAt: -1 })
      .lean();
  }
}

module.exports = ProductRepository;
