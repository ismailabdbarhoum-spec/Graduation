const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createProductController(productService) {
  return {
    create: asyncHandler(async (req, res) => {
      const files = req.files || [];
      const data = await productService.createProduct(req.user.id, req.body, files);
      res.status(201).json({ success: true, data });
    }),

    getOne: asyncHandler(async (req, res) => {
      const data = await productService.getById(req.params.productId);
      res.status(200).json({ success: true, data });
    }),

    list: asyncHandler(async (req, res) => {
      const data = await productService.listProducts(req.query);
      res.status(200).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const files = req.files || [];
      const data = await productService.updateProduct(
        req.user.id,
        req.params.productId,
        req.body,
        files
      );
      res.status(200).json({ success: true, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const data = await productService.deleteProduct(
        req.user.id,
        req.user.role,
        req.params.productId
      );
      res.status(200).json({ success: true, data });
    }),
  };
};
