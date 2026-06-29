const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createUserFollowController(userFollowService) {
  return {
    follow: asyncHandler(async (req, res) => {
      const data = await userFollowService.follow(req.user.id, req.params.userId);
      res.status(200).json({ success: true, data });
    }),

    unfollow: asyncHandler(async (req, res) => {
      const data = await userFollowService.unfollow(req.user.id, req.params.userId);
      res.status(200).json({ success: true, data });
    }),

    followers: asyncHandler(async (req, res) => {
      const data = await userFollowService.followersOf(req.params.userId, req.query);
      res.status(200).json({ success: true, data });
    }),

    following: asyncHandler(async (req, res) => {
      const data = await userFollowService.followingBy(req.params.userId, req.query);
      res.status(200).json({ success: true, data });
    }),
  };
};
