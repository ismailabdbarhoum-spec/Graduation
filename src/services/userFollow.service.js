const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');

class UserFollowService {
  constructor({ userFollowRepository }) {
    this.userFollowRepository = userFollowRepository;
  }

  async follow(followerId, followeeId) {
    assertValidObjectId(followerId);
    assertValidObjectId(followeeId);

    if (followerId === followeeId) {
      throw new AppError('You cannot follow yourself', 400);
    }

    try {
      await this.userFollowRepository.follow(followerId, followeeId);
    } catch (err) {
      if (err && err.code === 11000) {
        return { following: true, alreadyFollowing: true };
      }
      throw err;
    }
    return { following: true };
  }

  async unfollow(followerId, followeeId) {
    assertValidObjectId(followerId);
    assertValidObjectId(followeeId);
    await this.userFollowRepository.unfollow(followerId, followeeId);
    return { following: false };
  }

  async followersOf(userId, query) {
    assertValidObjectId(userId);
    const { page = 1, limit = 20 } = query;
    return this.userFollowRepository.paginateFollowers(userId, {
      page: Number(page),
      limit: Math.min(Number(limit) || 20, 100),
      sort: { createdAt: -1 },
      lean: true,
    });
  }

  async followingBy(userId, query) {
    assertValidObjectId(userId);
    const { page = 1, limit = 20 } = query;
    return this.userFollowRepository.paginateFollowing(userId, {
      page: Number(page),
      limit: Math.min(Number(limit) || 20, 100),
      sort: { createdAt: -1 },
      lean: true,
    });
  }
}

module.exports = UserFollowService;
