const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createProductCommentController(productCommentService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await productCommentService.createComment(
        req.user.id,
        req.params.productId,
        req.body
      );
      res.status(201).json({ success: true, data });
    }),

    listForProduct: asyncHandler(async (req, res) => {
      const data = await productCommentService.listForProduct(
        req.params.productId,
        req.query
      );
      res.status(200).json({ success: true, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const data = await productCommentService.deleteComment(
        req.user.id,
        req.user.role,
        req.params.productId,
        req.params.commentId
      );
      res.status(200).json({ success: true, data });
    }),
  };
};
