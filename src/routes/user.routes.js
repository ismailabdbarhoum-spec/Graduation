const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  updateMeSchema,
  changePasswordSchema,
  fcmTokenSchema,
} = require('../models/validations/user.validation');
const upload = require('../middleware/upload.middleware');
const normalizeProfilePayload = require('../middleware/normalizeProfilePayload.middleware');
const { userService, authMiddleware } = require('../container');
const createUserController = require('../controllers/user.controller');

const router = express.Router();
const userController = createUserController(userService); 

router.get('/me', authMiddleware, userController.getMe);
router.delete('/me', authMiddleware, userController.deleteMe);
router.patch(
  '/me',
  authMiddleware,
  normalizeProfilePayload,
  validate(updateMeSchema),
  userController.updateMe
);
router.patch('/me/fcm-token', authMiddleware, validate(fcmTokenSchema), userController.updateFcmToken);
router.patch(
  '/change-password',
  authMiddleware,
  validate(changePasswordSchema),
  userController.changePassword
);
router.post(
  '/profile/picture',
  authMiddleware,
  upload.single('image'),
  userController.uploadProfilePicture
);

module.exports = router;
