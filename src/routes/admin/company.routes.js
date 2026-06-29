const express = require('express');
const { validate } = require('../../middleware/validateRequest');
const {
  adminCompanyRequestIdSchema,
  adminListCompanyRequestsSchema,
  adminRejectCompanySchema,
  adminConfirmPaymentSchema,
} = require('../../models/validations/companyAuth.validation');
const { companyAuthService } = require('../../container');
const createAdminCompanyController = require('../../controllers/adminCompany.controller');

const router = express.Router();
const adminCompanyController = createAdminCompanyController(companyAuthService);

router.get('/requests', validate(adminListCompanyRequestsSchema, 'query'), adminCompanyController.list);

router.patch(
  '/requests/:id/approve',
  validate(adminCompanyRequestIdSchema, 'params'),
  adminCompanyController.approve
);

router.patch(
  '/requests/:id/reject',
  validate(adminCompanyRequestIdSchema, 'params'),
  validate(adminRejectCompanySchema),
  adminCompanyController.reject
);

router.patch(
  '/requests/:id/confirm-payment',
  validate(adminCompanyRequestIdSchema, 'params'),
  validate(adminConfirmPaymentSchema),
  adminCompanyController.confirmPayment
);

module.exports = router;
