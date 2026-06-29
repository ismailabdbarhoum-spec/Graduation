const express = require('express');
const { validate } = require('../../shared/middlewares/validateRequest');
const {
  registerSchema,
  assingPasswordSchema,
  loginSchema,
  googleLoginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyPasswordResetTokenSchema,
  resendVerificationSchema,
  resendPasswordResetTokenSchema,
} = require('./auth.validation');
const { authService } = require('../../container');
const createAuthController = require('./auth.controller');
const loginRateLimiter = require('../../shared/middlewares/loginRateLimit.middleware');

const router = express.Router();
const authController = createAuthController(authService);

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new account
 *     description: |
 *       Creates or replaces a **PendingUser** row and sends a six-digit email verification code.
 *       No **User** document exists until `POST /api/auth/verify-email` succeeds.
 *
 *       **Flow:** register → verify-email → assing-password → login
 *     operationId: authRegister
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             fullName: Ahmad Khalil
 *             email: ahmad.khalil@example.com
 *             location: Amman, Jordan
 *             birthDate: '1998-06-15'
 *             gender: male
 *     responses:
 *       201:
 *         description: Pending signup recorded — verification email sent
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/PendingRegistrationPreview'
 *                         message:
 *                           type: string
 *                           example: Registration successful. Please verify your email
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   email: ahmad.khalil@example.com
 *                   fullName: Ahmad Khalil
 *                   role: user
 *                   isVerifiedEmail: false
 *                 message: Registration successful. Please verify your email
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     description: |
 *       Returns JWT **accessToken** and **refreshToken** for all roles (`user`, `engineer`, `company`, `admin`).
 *       Sets `refreshToken` httpOnly cookie for browser clients.
 *     operationId: authLogin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: ahmad.khalil@example.com
 *             password: SecurePass1!
 *     responses:
 *       200:
 *         description: Authenticated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         accessToken:
 *                           type: string
 *                         refreshToken:
 *                           type: string
 *                         user:
 *                           type: object
 *                           description: Sanitized user object
 *             example:
 *               success: true
 *               data:
 *                 accessToken: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 refreshToken: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   email: ahmad.khalil@example.com
 *                   role: user
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Email not verified or account suspended
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/login', loginRateLimiter, validate(loginSchema), authController.login);

/**
 * @openapi
 * /api/auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email and promote PendingUser to User
 *     description: Validates the six-digit code, creates the **User** document, and deletes the pending row.
 *     operationId: authVerifyEmail
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyEmailRequest'
 *           example:
 *             email: ahmad.khalil@example.com
 *             token: '482910'
 *     responses:
 *       200:
 *         description: Email verified — user created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccessResponse'
 *             example:
 *               success: true
 *               message: Email verified successfully
 *               data:
 *                 user:
 *                   email: ahmad.khalil@example.com
 *                   isVerifiedEmail: true
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/verify-email', validate(verifyEmailSchema), authController.verifyEmail);

router.post('/assing-password', validate(assingPasswordSchema), authController.assingPassword);
router.post('/google-login', validate(googleLoginSchema), authController.googleLogin);
router.post('/resend-verification', validate(resendVerificationSchema), authController.resendVerification);
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);
router.post(
  '/verify-password-reset-token',
  validate(verifyPasswordResetTokenSchema),
  authController.verifyPasswordResetToken
);
router.post(
  '/resend-password-reset-token',
  validate(resendPasswordResetTokenSchema),
  authController.resendPasswordResetToken
);

module.exports = router;
