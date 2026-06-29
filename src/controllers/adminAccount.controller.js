const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createAdminAccountController(userService) {
  return {
    getAccounts: asyncHandler(async (req, res) => {
      const data = await userService.getUsersForAdmin(req.query);
      res.status(200).json({ success: true, data });
    }),

    suspend: asyncHandler(async (req, res) => {
      const data = await userService.updateAccountStatusForAdmin(
        req.user.id,
        req.params.userId,
        'suspended'
      );
      res.status(200).json({ success: true, data });
    }),

    activate: asyncHandler(async (req, res) => {
      const data = await userService.updateAccountStatusForAdmin(
        req.user.id,
        req.params.userId,
        'active'
      );
      res.status(200).json({ success: true, data });
    }),

    deleteAccount: asyncHandler(async (req, res) => {
      const data = await userService.deleteAccountForAdmin(req.user.id, req.params.userId);
      res.status(200).json({ success: true, data });
    }),

    upgradeToEngineer: asyncHandler(async (req, res) => {
      const data = await userService.upgradeToEngineerForAdmin(
        req.user.id,
        req.params.userId,
        req.body
      );
      res.status(200).json({ success: true, data });
    }),

    changeRole: asyncHandler(async (req, res) => {
      const data = await userService.changeRoleForAdmin(req.user.id, req.params.userId, req.body);
      res.status(200).json({ success: true, data });
    }),

    upgradeToAdmin: asyncHandler(async (req, res) => {
      const data = await userService.upgradeToAdminForAdmin(req.user.id, req.params.userId);
      res.status(200).json({ success: true, data });
    }),
  };
};
