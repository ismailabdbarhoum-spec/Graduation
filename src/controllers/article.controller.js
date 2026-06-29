const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createArticleController(articleService, likeService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await articleService.createArticle(req.user.id, req.body);
      res.status(201).json({ success: true, data });
    }),

    getOne: asyncHandler(async (req, res) => {
      const data = await articleService.getById(req.params.articleId);
      res.status(200).json({ success: true, data });
    }),

    list: asyncHandler(async (req, res) => {
      const data = await articleService.listArticles(req.query);
      res.status(200).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const data = await articleService.updateArticle(req.user.id, req.params.articleId, req.body);
      res.status(200).json({ success: true, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const data = await articleService.deleteArticle(req.user.id, req.params.articleId);
      res.status(200).json({ success: true, data });
    }),

    uploadCover: asyncHandler(async (req, res) => {
      const data = await articleService.uploadCover(
        req.user.id,
        req.params.articleId,
        req.file
      );
      res.status(200).json({ success: true, data });
    }),

    toggleLike: asyncHandler(async (req, res) => {
      const data = await likeService.toggleLike(req.user.id, {
        targetType: 'Article',
        targetId: req.params.articleId,
      });
      res.status(200).json({ success: true, data });
    }),
  };
};
