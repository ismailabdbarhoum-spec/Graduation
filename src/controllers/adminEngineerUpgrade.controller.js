const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createAdminEngineerUpgradeController(engineerUpgradeService) {
  return {
    list: asyncHandler(async (req, res) => {
      const data = await engineerUpgradeService.listRequestsForAdmin(req.user.role, req.query);
      res.status(200).json({ success: true, data });
    }),

    approve: asyncHandler(async (req, res) => {
      const data = await engineerUpgradeService.approveRequest(req.user.role, req.params.id);
      res.status(200).json({ success: true, data });
    }),

    reject: asyncHandler(async (req, res) => {
      const data = await engineerUpgradeService.rejectRequest(
        req.user.role,
        req.params.id,
        req.body?.reason
      );
      res.status(200).json({ success: true, data });
    }),
  };
};
