const express = require('express');
const { validate } = require('../../middleware/validateRequest');
const {
  adminAccountUserIdSchema,
  adminAccountsListQuerySchema,
  adminUpgradeToEngineerSchema,
  adminChangeRoleSchema,
} = require('../../models/validations/user.validation');
const { userService } = require('../../container');
const createAdminAccountController = require('../../controllers/adminAccount.controller');

const router = express.Router();
const adminAccountController = createAdminAccountController(userService);

router.get('/', validate(adminAccountsListQuerySchema, 'query'), adminAccountController.getAccounts);

router.patch(
  '/:userId/suspend',
  validate(adminAccountUserIdSchema, 'params'),
  adminAccountController.suspend
);

router.patch(
  '/:userId/activate',
  validate(adminAccountUserIdSchema, 'params'),
  adminAccountController.activate
);

router.patch(
  '/:userId/upgrade-to-engineer',
  validate(adminAccountUserIdSchema, 'params'),
  validate(adminUpgradeToEngineerSchema),
  adminAccountController.upgradeToEngineer
);

router.patch(
  '/:userId/change-role',
  validate(adminAccountUserIdSchema, 'params'),
  validate(adminChangeRoleSchema),
  adminAccountController.changeRole
);

router.patch(
  '/:userId/upgrade-to-admin',
  validate(adminAccountUserIdSchema, 'params'),
  adminAccountController.upgradeToAdmin
);

router.delete(
  '/:userId',
  validate(adminAccountUserIdSchema, 'params'),
  adminAccountController.deleteAccount
);

module.exports = router;
