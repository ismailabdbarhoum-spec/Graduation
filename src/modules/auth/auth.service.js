const { OAuth2Client } = require('google-auth-library');
const AppError = require('../../utils/appError');
const sanitizeUser = require('../../utils/sanitizeUser');

class AuthService {
  constructor({
    userRepository,
    pendingUserRepository,
    passwordService,
    tokenService,
    notificationService,
    verificationTokenTtlMs,
    pendingUserDocumentTtlMs,
    passwordResetTokenTtlMs,
    googleClientId,
    companyRepository,
  }) {
    this.userRepository = userRepository;
    this.pendingUserRepository = pendingUserRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
    this.notificationService = notificationService;
    this.companyRepository = companyRepository;
    this.verificationTokenTtlMs = verificationTokenTtlMs;
    this.pendingUserDocumentTtlMs = pendingUserDocumentTtlMs ?? verificationTokenTtlMs;
    this.passwordResetTokenTtlMs = passwordResetTokenTtlMs;
    this.googleClientId = googleClientId;
    this.googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;
  }

  async register(payload) {
    const { fullName, email, location, birthDate, gender } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new AppError('Email is already registered', 409);
    }

    const verificationCode = this.tokenService.generateVerificationCode();
    const hashedCode = await this.tokenService.hashToken(verificationCode);
    const expiresAtVerification = new Date(Date.now() + this.verificationTokenTtlMs);
    const documentTtlMs = Math.max(
      this.verificationTokenTtlMs,
      this.pendingUserDocumentTtlMs
    );
    const expiresAtDocument = new Date(Date.now() + documentTtlMs);

    const pending = await this.pendingUserRepository.upsertByEmail(normalizedEmail, {
      fullName: fullName.trim(),
      birthDate: new Date(birthDate),
      gender: gender ? gender.trim() : null,
      location: location ? location.trim() : null,
      emailVerificationToken: hashedCode,
      emailVerificationExpires: expiresAtVerification,
      expiresAt: expiresAtDocument,
    });

    try {
      await this.notificationService.sendVerification({
        to: normalizedEmail,
        firstName: pending.fullName.split(' ')[0],
        token: verificationCode,
      });
    } catch (err) {
      await this.pendingUserRepository.deleteByEmail(normalizedEmail);
      throw err;
    }

    return {
      user: sanitizeUser.sanitizePendingRegistration(pending),
      message: 'Registration successful. Please verify your email',
    };
  }

  async resendVerification(payload) {
    const { email } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    const pending = await this.pendingUserRepository.findByEmailWithVerificationSecrets(
      normalizedEmail
    );
    if (!pending) {
      throw new AppError('No pending registration found for this email', 404);
    }

    await this._refreshPendingEmailVerification(pending);

    return { message: 'Verification code resent successfully' };
  }

  async _refreshPendingEmailVerification(pendingDoc) {
    const verificationCode = this.tokenService.generateVerificationCode();
    const hashedCode = await this.tokenService.hashToken(verificationCode);
    const expiresAtVerification = new Date(Date.now() + this.verificationTokenTtlMs);
    const documentTtlMs = Math.max(
      this.verificationTokenTtlMs,
      this.pendingUserDocumentTtlMs
    );
    const expiresAtDocument = new Date(Date.now() + documentTtlMs);

    await this.pendingUserRepository.upsertByEmail(pendingDoc.email, {
      fullName: pendingDoc.fullName,
      birthDate: pendingDoc.birthDate,
      gender: pendingDoc.gender ?? null,
      location: pendingDoc.location ?? null,
      emailVerificationToken: hashedCode,
      emailVerificationExpires: expiresAtVerification,
      expiresAt: expiresAtDocument,
    });

    await this.notificationService.sendVerification({
      to: pendingDoc.email.toLowerCase().trim(),
      firstName: pendingDoc.fullName.split(' ')[0],
      token: verificationCode,
    });
  }

  async assingPassword(payload) {
    const { email, password } = payload;
    const user = await this.userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    if (user.password) {
      throw new AppError('Password already assigned', 400);
    }
    const hashedPassword = await this.passwordService.hash(password);
    await this.userRepository.updatePasswordById(user._id, hashedPassword);
    const updated = await this.userRepository.findById(user._id);
    return {
      user: sanitizeUser(updated || user),
      message: 'Password set successfully. then you can sign in.',
    };
  }

  _assertAccountCanSignIn(user) {
    if (user.accountStatus === 'suspended') {
      throw new AppError('Your account is suspended', 403);
    }
  }

  async login(payload) {
    const { email, password } = payload;

    const user = await this.userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const passwordOk = await this.passwordService.compare(password, user.password);
    if (!passwordOk) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.verification?.email?.isVerified) {
      throw new AppError('Please verify your email before signing in', 403);
    }

    this._assertAccountCanSignIn(user);

    if (user.role === 'company') {
      const company = await this.companyRepository.findByUserId(user._id);
      if (!company || company.status !== 'active') {
        throw new AppError('Your company account is not active yet', 403);
      }
    }

    const tokens = this.tokenService.generateTokens(user);

    return {
      userId: String(user._id),
      name: user.fullName,
      email: user.email,
      role: user.role,
      ...tokens,
    };
  }

  async googleLogin(payload) {
    const { idToken } = payload;
 
    const googlePayload = await this._verifyGoogleToken(idToken);
    const user = await this._findOrCreateGoogleUser(googlePayload);

    this._assertAccountCanSignIn(user);

    if (user.role === 'company') {
      const company = await this.companyRepository.findByUserId(user._id);
      if (!company || company.status !== 'active') {
        throw new AppError('Your company account is not active yet', 403);
      }
    }

    const tokens = this.tokenService.generateTokens(user);
    return {
      userId: String(user._id),
      name: user.fullName,
      email: user.email,
      role: user.role,
      ...tokens,
    };
  }

  async forgotPassword(payload) {
    const { email } = payload;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Email not found', 404);
    }

    await this._sendPasswordResetCode(user);

    return { message: 'Password reset email sent' };
  }

  async resendPasswordResetToken(payload) {
    const { email } = payload;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Email not found', 404);
    }

    await this._sendPasswordResetCode(user);

    return { message: 'Password reset code resent successfully' };
  }

  async _sendPasswordResetCode(user) {
    const resetCode = this.tokenService.generateVerificationCode();
    const hashedCode = await this.tokenService.hashToken(resetCode);
    const expiresAt = new Date(Date.now() + this.passwordResetTokenTtlMs);

    await this.userRepository.updatePasswordResetToken(user._id, hashedCode, expiresAt);

    await this.notificationService.sendPasswordReset({
      to: user.email,
      firstName: user.fullName.split(' ')[0],
      token: resetCode,
    });
  }

  /**
   * Sets new password using Bearer session JWT from `verifyPasswordResetToken` (not the email OTP).
   * لا يقبل رمز البريد هنا — فقط كلمة المرور الجديدة مع `Authorization: Bearer <passwordResetToken>`.
   */
  async resetPassword(input) {
    const { password, authorizationHeader } = input;
    const header = authorizationHeader;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError(
        'Password reset session required. Call verify-password-reset-token first.',
        401
      );
    }

    const sessionToken = header.slice('Bearer '.length).trim();
    if (!sessionToken) {
      throw new AppError('Password reset session required', 401);
    }

    let payload;
    try {
      payload = this.tokenService.verifyPasswordResetSessionToken(sessionToken);
    } catch {
      throw new AppError('Invalid or expired password reset session', 401);
    }

    const user = await this.userRepository.findByIdWithPasswordResetFields(payload.sub);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const pr = user.passwordReset || {};
    if (
      !pr.verificationToken ||
      !pr.verificationTokenExpires ||
      pr.verificationTokenExpires < Date.now()
    ) {
      throw new AppError('Password reset token expired. Request a new code.', 403);
    }

    const hashedPassword = await this.passwordService.hash(password);
    await this.userRepository.resetPasswordById(user._id, hashedPassword);

    return { message: 'Password reset successfully' };
  }

  async verifyPasswordResetToken(payload) {
    const { token, email } = payload;
    const user = await this.userRepository.findByEmailWithPasswordResetToken(email);
    if (!user) {
      throw new AppError('Email not found', 404);
    }

    const pr = user.passwordReset || {};
    if (
      !pr.verificationToken ||
      !pr.verificationTokenExpires ||
      pr.verificationTokenExpires < Date.now()
    ) {
      throw new AppError('Password reset token expired', 403);
    }

    const isMatch = await this.tokenService.compareToken(token, pr.verificationToken);
    if (!isMatch) {
      throw new AppError('Invalid or expired password reset token', 403);
    }

    const passwordResetToken = this.tokenService.createPasswordResetSessionToken(user._id);

    return {
      message: 'Password reset token verified',
      passwordResetToken,
    };
  }

  async verifyEmail({ token, email }) {
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const pending = await this.pendingUserRepository.findByEmailWithVerificationSecrets(
      normalizedEmail
    );

    if (!pending) {
      throw new AppError('Invalid email or expired registration', 400);
    }

    const veExpires = pending.emailVerificationExpires?.getTime?.() ?? 0;
    if (!pending.emailVerificationToken || Date.now() > veExpires) {
      throw new AppError('Verification token has expired', 403);
    }

    const isMatch = await this.tokenService.compareToken(token, pending.emailVerificationToken);
    if (!isMatch) {
      throw new AppError('Invalid or expired verification token', 403);
    }

    try {
      const user = await this.userRepository.createLocalVerifiedUser({
        fullName: pending.fullName,
        email: pending.email,
        location: pending.location,
        birthDate: pending.birthDate,
        gender: pending.gender,
      });

      await this.pendingUserRepository.deleteByEmail(normalizedEmail);

      return {
        user: sanitizeUser(user),
        message: 'Email verified. please assign your password',
      };
    } catch (err) {
      if (err?.code === 11000 || err?.message?.includes('duplicate')) {
        await this.pendingUserRepository.deleteByEmail(normalizedEmail);
        throw new AppError('Email already registered', 409);
      }
      throw err;
    }
  }

  async _verifyGoogleToken(idToken) {
    if (!this.googleClient || !this.googleClientId) {
      throw new AppError('Google login is not configured', 500);
    }

    let ticket;
    try {
      ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.googleClientId,
      });
    } catch {
      throw new AppError('Invalid Google token', 401);
    }

    const payload = ticket.getPayload();

    if (!payload?.email || !payload?.sub) {
      throw new AppError('Invalid Google token payload', 401);
    }

    if (!payload.email_verified) {
      throw new AppError('Google email is not verified', 401);
    }

    return payload;
  }

  async _findOrCreateGoogleUser(googlePayload) {
    const email = googlePayload.email.toLowerCase().trim();
    const googleId = googlePayload.sub;
    const fullName = (googlePayload.name || '').trim() || null;
    const profileImageUrl = googlePayload.picture || null;

    let user = await this.userRepository.findByEmail(email);

    if (!user) {
      user = await this.userRepository.createGoogleUser({
        fullName,
        email,
        googleId,
        profileImageUrl,
      });
    } else {
      if (user.googleId && user.googleId !== googleId) {
        throw new AppError('Google account does not match this user', 409);
      }

      user = await this.userRepository.linkGoogleAuthById(user._id, {
        googleId,
        fullName,
        profileImageUrl,
      });
    }

    try {
      await this.pendingUserRepository.deleteByEmail(email);
    } catch {
      /* best-effort cleanup; do not block OAuth */
    }

    return user;
  }
}

module.exports = AuthService;
