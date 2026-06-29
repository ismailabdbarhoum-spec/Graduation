const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createEngineerController(engineerService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await engineerService.registerEngineer(
        req.user.id,
        req.user.role,
        req.body,
        req.file
      );
      res.status(201).json({ success: true, data });
    }),

    getMine: asyncHandler(async (req, res) => {
      const data = await engineerService.getMyProfile(req.user.id);
      res.status(200).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const data = await engineerService.updateMyProfile(req.user.id, req.body, req.file);
      res.status(200).json({ success: true, data });
    }),

    list: asyncHandler(async (req, res) => {
      const data = await engineerService.listEngineers(req.query);
      res.status(200).json({ success: true, data });
    }),
  };
};
