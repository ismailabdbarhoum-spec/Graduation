const UserFollow = require('../models/userFollow.model');

class UserFollowRepository {
  follow(followerId, followeeId) {
    return UserFollow.create({ followerId, followeeId });
  }

  unfollow(followerId, followeeId) {
    return UserFollow.findOneAndDelete({ followerId, followeeId });
  }

  isFollowing(followerId, followeeId) {
    return UserFollow.exists({ followerId, followeeId });
  }

  findFollowerIdsByFollowee(followeeId) {
    return UserFollow.find({ followeeId }).distinct('followerId').lean();
  }

  paginateFollowing(followerId, options) {
    return UserFollow.paginate({ followerId }, options);
  }

  paginateFollowers(followeeId, options) {
    return UserFollow.paginate({ followeeId }, options);
  }
}

module.exports = UserFollowRepository;
