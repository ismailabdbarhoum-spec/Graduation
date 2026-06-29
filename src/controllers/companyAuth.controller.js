const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createCompanyAuthController(companyAuthService) {
  return {
    registrationInfo: asyncHandler(async (req, res) => {
      const data = companyAuthService.getRegistrationInfo();
      res.status(200).json({ success: true, data });
    }),

    sendOtp: asyncHandler(async (req, res) => {
      const data = await companyAuthService.sendOtp(req.body);
      res.status(200).json({ success: true, data });
    }),


    verifyOtp: asyncHandler(async (req, res) => {
      const data = await companyAuthService.verifyOtp(req.body);
      res.status(200).json({ success: true, data });
    }),

    register: asyncHandler(async (req, res) => {
      const data = await companyAuthService.register(req.body, req.files);
      res.status(201).json({ success: true, data });
    }),
   
  };
};
