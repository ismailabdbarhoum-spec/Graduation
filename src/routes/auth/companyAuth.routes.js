const express = require('express');
const { validate } = require('../../middleware/validateRequest');
const {
  companySendOtpSchema,
  companyVerifyOtpSchema,
  companyRegisterSchema,
  companyLoginSchema,
} = require('../../models/validations/companyAuth.validation');
const { companyAuthService, authService } = require('../../container');
const createCompanyAuthController = require('../../controllers/companyAuth.controller');
const createAuthController = require('../../modules/auth/auth.controller');
const companyRegistrationUpload = require('../../middleware/companyRegistrationUpload.middleware');
const loginRateLimiter = require('../../shared/middlewares/loginRateLimit.middleware');

const router = express.Router();
const companyAuthController = createCompanyAuthController(companyAuthService);
const authController = createAuthController(authService);

router.get('/registration-info', companyAuthController.registrationInfo);

router.post('/send-otp', validate(companySendOtpSchema), companyAuthController.sendOtp);

router.post('/verify-otp', validate(companyVerifyOtpSchema), companyAuthController.verifyOtp);

router.post(
  '/register',
  companyRegistrationUpload,
  validate(companyRegisterSchema),
  companyAuthController.register
);


/** @deprecated Use `POST /api/auth/login`. Same validation (email + password). */
router.post('/login', loginRateLimiter, validate(companyLoginSchema), authController.login);

module.exports = router;
