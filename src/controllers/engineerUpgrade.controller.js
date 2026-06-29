const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createEngineerUpgradeController(engineerUpgradeService) {
  return {
    request: asyncHandler(async (req, res) => {
      const data = await engineerUpgradeService.requestUpgrade(
        req.user.id,
        req.user.role,
        req.body
      );
      res.status(201).json({ success: true, data });
    }),
  };
};
