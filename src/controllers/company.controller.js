const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createCompanyController(companyService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await companyService.createCompany(req.user.id, req.user.role, req.body);
      res.status(201).json({ success: true, data });
    }),

    getMine: asyncHandler(async (req, res) => {
      const data = await companyService.getMyCompany(req.user.id);
      res.status(200).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const data = await companyService.updateMyCompany(
        req.user.id,
        req.user.role,
        req.params.companyId,
        req.body
      );
      res.status(200).json({ success: true, data });
    }),

    uploadLogo: asyncHandler(async (req, res) => {
      const data = await companyService.uploadLogo(
        req.user.id,
        req.user.role,
        req.params.companyId,
        req.file
      );
      res.status(200).json({ success: true, data });
    }),

    uploadMyLogo: asyncHandler(async (req, res) => {
      const data = await companyService.uploadMyLogo(req.user.id, req.user.role, req.file);
      res.status(200).json({ success: true, data });
    }),

    list: asyncHandler(async (req, res) => {
      const data = await companyService.listCompanies(req.query);
      res.status(200).json({ success: true, data });
    }),

    getEngineers: asyncHandler(async (req, res) => {
      const data = await companyService.getEngineers(req.params.companyId);
      res.status(200).json({ success: true, data });
    }),

    getProducts: asyncHandler(async (req, res) => {
      const data = await companyService.getProducts(req.params.companyId);
      res.status(200).json({ success: true, data });
    }),
  };
};
