const asyncHandler = require('../../shared/middlewares/asyncHandler');
const env = require('../../config/env');

module.exports = function createAuthController(authService) {
  return {
    register: asyncHandler(async (req, res) => {
      const data = await authService.register(req.body);
      res.status(201).json({ success: true, data });
    }),

    assingPassword: asyncHandler(async (req, res) => {
      const data = await authService.assingPassword(req.body);
      res.status(200).json({ success: true, data });
    }),

    login: asyncHandler(async (req, res) => {
      const data = await authService.login(req.body);
      res.cookie('refreshToken', data.refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: env.jwt.refreshExpiresInMs,
      });
      res.status(200).json({ success: true, data });
    }),

    googleLogin: asyncHandler(async (req, res) => {
      const data = await authService.googleLogin(req.body);
      res.status(200).json({ success: true, data });
    }),

    forgotPassword: asyncHandler(async (req, res) => {
      const data = await authService.forgotPassword(req.body);
      res.status(200).json({ success: true, data });
    }),

    resetPassword: asyncHandler(async (req, res) => {
      const data = await authService.resetPassword({
        password: req.body.password,
        authorizationHeader: req.headers.authorization,
      });
      res.status(200).json({ success: true, data });
    }),

    verifyPasswordResetToken: asyncHandler(async (req, res) => {
      const data = await authService.verifyPasswordResetToken(req.body);
      res.status(200).json({ success: true, data });
    }),

    verifyEmail: asyncHandler(async (req, res) => {
      const data = await authService.verifyEmail(req.body);
      res.status(200).json({ success: true, data });
    }),

    resendVerification: asyncHandler(async (req, res) => {
      const data = await authService.resendVerification(req.body);
      res.status(200).json({ success: true, data });
    }),

    resendPasswordResetToken: asyncHandler(async (req, res) => {
      const data = await authService.resendPasswordResetToken(req.body);
      res.status(200).json({ success: true, data });
    }),
  };
};
