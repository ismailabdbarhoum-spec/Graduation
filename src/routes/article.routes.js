const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  createArticleSchema,
  updateArticleSchema,
  articleIdParamSchema,
  listArticleQuerySchema,
} = require('../models/validations/article.validation');
const {
  createArticleCommentSchema,
  listArticleCommentQuerySchema,
  articleCommentParamsSchema,
} = require('../models/validations/articleComment.validation');
const upload = require('../middleware/upload.middleware');
const { restrictTo } = require('../middleware/roles.middleware');
const { authMiddleware, articleService, articleCommentService, likeService } = require('../container');
const createArticleController = require('../controllers/article.controller');
const createArticleCommentController = require('../controllers/articleComment.controller');

const router = express.Router();
const articleController = createArticleController(articleService, likeService);
const articleCommentController = createArticleCommentController(articleCommentService);

router.get(
  '/',
  validate(listArticleQuerySchema, 'query'),
  articleController.list
);
router.get(
  '/:articleId',
  validate(articleIdParamSchema, 'params'),
  articleController.getOne
);
router.post('/', authMiddleware, restrictTo( 'admin'), validate(createArticleSchema), articleController.create);
router.patch(
  '/:articleId',
  authMiddleware,
  restrictTo('company', 'admin'),
  validate(articleIdParamSchema, 'params'),
  validate(updateArticleSchema),
  articleController.update
);
router.delete(
  '/:articleId',
  authMiddleware,
  restrictTo('admin'),
  validate(articleIdParamSchema, 'params'),
  articleController.remove
);
router.post(
  '/:articleId/cover',
  authMiddleware,
  restrictTo('company', 'admin', 'engineer'),
  validate(articleIdParamSchema, 'params'),
  upload.single('image'),
  articleController.uploadCover
);

router.post(
  '/:articleId/like',
  authMiddleware,
  validate(articleIdParamSchema, 'params'),
  articleController.toggleLike
);
router.post(
  '/:articleId/comments',
  authMiddleware,
  restrictTo('engineer', 'admin'),
  validate(articleIdParamSchema, 'params'),
  validate(createArticleCommentSchema),
  articleCommentController.create
);

router.get(
  '/:articleId/comments',
  validate(articleIdParamSchema, 'params'),
  validate(listArticleCommentQuerySchema, 'query'),
  articleCommentController.listForArticle
);
router.delete(
  '/:articleId/comments/:commentId',
  authMiddleware,
  validate(articleCommentParamsSchema, 'params'),
  articleCommentController.remove
);


module.exports = router;
