const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createUserController(userService) {
  return {
    getMe: asyncHandler(async (req, res) => {
      const data = await userService.getCurrentUser(req.user.id);
      res.status(200).json({ success: true, data });
    }),

    updateMe: asyncHandler(async (req, res) => {
      const data = await userService.updateCurrentUser(req.user.id, req.body);
      res.status(200).json({ success: true, data });
    }),

    changePassword: asyncHandler(async (req, res) => {
      const { oldPassword, newPassword } = req.body;
      const data = await userService.changePassword(req.user.id, oldPassword, newPassword);
      res.status(200).json({ success: true, data });
    }),

    uploadProfilePicture: asyncHandler(async (req, res) => {
      const data = await userService.uploadProfilePicture(req.user.id, req.file);
      res.status(200).json({ success: true, data });
    }),

    updateFcmToken: asyncHandler(async (req, res) => {
      const data = await userService.updateFcmToken(req.user.id, req.body.fcmToken);
      res.status(200).json({ success: true, data });
    }),

    deleteMe: asyncHandler(async (req, res) => {
      const data = await userService.deleteAccount(req.user.id);
      res.status(200).json({ success: true, data });
    }),
  };
};
