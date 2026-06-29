const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const HASH_SALT_ROUNDS = 10;

class TokenService {
  constructor({
    secret,
    expiresIn,
    refreshSecret,
    refreshExpiresIn,
    companyJwt,
  }) {
    if (!secret) {
      throw new Error('TokenService requires a JWT secret');
    }
    this.secret = secret;
    this.expiresIn = expiresIn || '7d';
    this.refreshSecret = refreshSecret || secret;
    this.refreshExpiresIn = refreshExpiresIn || '30d';

    const cj = companyJwt || {};
    this.companySecret = cj.secret || secret;
    this.companyExpiresIn = cj.expiresIn || this.expiresIn;
    this.companyRefreshSecret = cj.refreshSecret || this.refreshSecret;
    this.companyRefreshExpiresIn = cj.refreshExpiresIn || this.refreshExpiresIn;
    this.companyRegistrationTokenExpiresIn = cj.registrationTokenExpiresIn || '30m';
  }

  // ── JWT tokens ──

  createAccessToken(user) {
    const id = user && user._id != null ? user._id : user;
    const payload =
      user && typeof user === 'object' && user.email != null
        ? {
            sub: String(user._id),
            userId: String(user._id),
            email: user.email,
            role: user.role,
          }
        : { sub: String(id) };

    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn,
    });
  }

  createRefreshToken(userId) {
    const id = userId && userId._id != null ? userId._id : userId;
    return jwt.sign({ sub: String(id), type: 'refresh' }, this.refreshSecret, {
      expiresIn: this.refreshExpiresIn,
    });
  }

  generateTokens(user) {
    return {
      accessToken: this.createAccessToken(user),
      refreshToken: this.createRefreshToken(user._id != null ? user._id : user),
    };
  }

  verifyAccessToken(token) {
    return jwt.verify(token, this.secret);
  }

  verifyRefreshToken(token) {
    return jwt.verify(token, this.refreshSecret);
  }

  /**
   * Short-lived JWT after email OTP verification; used only for POST reset-password (Bearer).
   */
  createPasswordResetSessionToken(userId) {
    return jwt.sign(
      { sub: String(userId), purpose: 'password_reset' },
      this.secret,
      { expiresIn: '15m' }
    );
  }

  verifyPasswordResetSessionToken(token) {
    const payload = jwt.verify(token, this.secret);
    if (payload.purpose !== 'password_reset' || !payload.sub) {
      const err = new Error('Invalid password reset session');
      err.name = 'JsonWebTokenError';
      throw err;
    }
    return payload;
  }

  // ── Verification / reset codes ──

  generateVerificationCode() {
    return crypto.randomInt(100_000, 1_000_000).toString();
  }

  hashToken(plainToken) {
    return bcrypt.hash(plainToken, HASH_SALT_ROUNDS);
  }

  compareToken(plainToken, hashedToken) {
    return bcrypt.compare(plainToken, hashedToken);
  }

  // ── Company portal registration session (isolated secret) ──

  createCompanyRegistrationToken(email) {
    const sub = String(email).toLowerCase().trim();
    return jwt.sign({ sub, purpose: 'company_registration' }, this.companySecret, {
      expiresIn: this.companyRegistrationTokenExpiresIn,
    });
  }

  verifyCompanyRegistrationToken(token) {
    const payload = jwt.verify(token, this.companySecret);
    if (payload.purpose !== 'company_registration' || !payload.sub) {
      const err = new Error('Invalid company registration session');
      err.name = 'JsonWebTokenError';
      throw err;
    }
    return { email: String(payload.sub).toLowerCase().trim() };
  }
}

module.exports = TokenService;
