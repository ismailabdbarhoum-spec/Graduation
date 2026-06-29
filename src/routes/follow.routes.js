const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  followeeIdParamSchema,
  listFollowQuerySchema,
} = require('../models/validations/follow.validation');
const { authMiddleware, userFollowService } = require('../container');
const createUserFollowController = require('../controllers/userFollow.controller');

const router = express.Router();
const userFollowController = createUserFollowController(userFollowService);

router.post(
  '/:userId/follow',
  authMiddleware,
  validate(followeeIdParamSchema, 'params'),
  userFollowController.follow
);
router.delete(
  '/:userId/follow',
  authMiddleware,
  validate(followeeIdParamSchema, 'params'),
  userFollowController.unfollow
);
router.get(
  '/:userId/followers',
  validate(followeeIdParamSchema, 'params'),
  validate(listFollowQuerySchema, 'query'),
  userFollowController.followers
);
router.get(
  '/:userId/following',
  validate(followeeIdParamSchema, 'params'),
  validate(listFollowQuerySchema, 'query'),
  userFollowController.following
);

module.exports = router;
