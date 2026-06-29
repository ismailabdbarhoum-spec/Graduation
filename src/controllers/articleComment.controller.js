const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createArticleCommentController(articleCommentService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await articleCommentService.createComment(
        req.user.id,
        req.user.role,
        req.params.articleId,
        req.body
      );
      res.status(201).json({ success: true, data });
    }),

    listForArticle: asyncHandler(async (req, res) => {
      const data = await articleCommentService.listForArticle(
        req.params.articleId,
        req.query
      );
      res.status(200).json({ success: true, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const data = await articleCommentService.deleteComment(
        req.user.id,
        req.user.role,
        req.params.articleId,
        req.params.commentId
      );
      res.status(200).json({ success: true, data });
    }),
  };
};
