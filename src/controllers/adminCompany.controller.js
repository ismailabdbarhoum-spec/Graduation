const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createAdminCompanyController(companyAuthService) {
  return {
    list: asyncHandler(async (req, res) => {
      const data = await companyAuthService.listRequestsForAdmin(req.user.role, req.query);
      res.status(200).json({ success: true, data });
    }),

    approve: asyncHandler(async (req, res) => {
      const data = await companyAuthService.approveRequest(req.user.role, req.params.id);
      res.status(200).json({ success: true, data });
    }),

    reject: asyncHandler(async (req, res) => {
      const data = await companyAuthService.rejectRequest(
        req.user.role,
        req.params.id,
        req.body?.reason
      );
      res.status(200).json({ success: true, data });
    }),

    confirmPayment: asyncHandler(async (req, res) => {
      const data = await companyAuthService.confirmPayment(req.user.role, req.params.id, req.body);
      res.status(200).json({ success: true, data });
    }),
  };
};
