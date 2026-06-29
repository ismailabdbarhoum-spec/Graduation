const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createLikeController(likeService) {
  return {
    toggle: asyncHandler(async (req, res) => {
      const data = await likeService.toggleLike(req.user.id, req.body);
      res.status(200).json({ success: true, data });
    }),
  };
};
