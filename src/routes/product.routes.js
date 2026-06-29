const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  listProductQuerySchema,
} = require('../models/validations/product.validation');
const upload = require('../middleware/upload.middleware');
const {
  createProductCommentSchema,
  listProductCommentQuerySchema,
  productCommentParamsSchema,
} = require('../models/validations/productComment.validation');
const { authMiddleware, productService, productCommentService } = require('../container');
const createProductController = require('../controllers/product.controller');
const createProductCommentController = require('../controllers/productComment.controller');
const { restrictTo } = require('../middleware/roles.middleware');
const router = express.Router();
const productController = createProductController(productService);
const productCommentController = createProductCommentController(productCommentService);

router.get(
  '/',
  validate(listProductQuerySchema, 'query'),
  productController.list
);
router.get(
  '/:productId',
  validate(productIdParamSchema, 'params'),
  productController.getOne
);
router.post(
  '/',
  authMiddleware,
  upload.array('images', 12),
  validate(createProductSchema),
  productController.create
);

router.patch(
  '/:productId',
  authMiddleware,
  upload.array('images', 12),
  validate(productIdParamSchema, 'params'),
  validate(updateProductSchema),
  productController.update
);
router.delete(
  '/:productId',
  authMiddleware,
  restrictTo('company', 'admin','user'),
  validate(productIdParamSchema, 'params'),
  productController.remove
);

router.post(
  '/:productId/comments',
  authMiddleware,
  validate(productIdParamSchema, 'params'),
  validate(createProductCommentSchema),
  productCommentController.create
);
router.get(
  '/:productId/comments',
  validate(productIdParamSchema, 'params'),
  validate(listProductCommentQuerySchema, 'query'),
  productCommentController.listForProduct
);
router.delete(
  '/:productId/comments/:commentId',
  authMiddleware,
  validate(productCommentParamsSchema, 'params'),
  productCommentController.remove
);

module.exports = router;
