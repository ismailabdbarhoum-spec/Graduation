const express = require('express');
const { validate } = require('../../middleware/validateRequest');
const {
  adminEngineerUpgradeRequestIdSchema,
  adminListEngineerUpgradeRequestsSchema,
  adminRejectEngineerUpgradeSchema,
} = require('../../models/validations/engineerUpgrade.validation');
const { engineerUpgradeService } = require('../../container');
const createAdminEngineerUpgradeController = require('../../controllers/adminEngineerUpgrade.controller');

const router = express.Router();
const adminEngineerUpgradeController = createAdminEngineerUpgradeController(engineerUpgradeService);

router.get(
  '/requests',
  validate(adminListEngineerUpgradeRequestsSchema, 'query'),
  adminEngineerUpgradeController.list
);

router.patch(
  '/requests/:id/approve',
  validate(adminEngineerUpgradeRequestIdSchema, 'params'),
  adminEngineerUpgradeController.approve
);

router.patch(
  '/requests/:id/reject',
  validate(adminEngineerUpgradeRequestIdSchema, 'params'),
  validate(adminRejectEngineerUpgradeSchema),
  adminEngineerUpgradeController.reject
);

module.exports = router;
