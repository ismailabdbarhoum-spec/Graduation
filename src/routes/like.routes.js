const express = require('express');
const { validate } = require('../middleware/validateRequest');
const { toggleLikeSchema } = require('../models/validations/like.validation');
const { authMiddleware, likeService } = require('../container');
const createLikeController = require('../controllers/like.controller');

const router = express.Router();
const likeController = createLikeController(likeService);

router.post('/', authMiddleware, validate(toggleLikeSchema), likeController.toggle);


module.exports = router;
