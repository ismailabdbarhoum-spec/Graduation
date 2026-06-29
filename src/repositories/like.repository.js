const Like = require('../models/like.model');

class LikeRepository {
  findOne(userId, targetType, targetId) {
    return Like.findOne({ userId, targetType, targetId }).lean();
  }

  create(data) {
    return Like.create(data);
  }

  deleteOne(userId, targetType, targetId) {
    return Like.findOneAndDelete({ userId, targetType, targetId });
  }

  paginate(filter, options) {
    return Like.paginate(filter, options);
  }
}

module.exports = LikeRepository;
