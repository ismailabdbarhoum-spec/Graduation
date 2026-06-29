const User = require('../models/user.model');

class UserRepository {
  findById(id) {
    return User.findById(id);
  }

  /**
   * Minimal user for JWT middleware (id + role). / استعلام خفيف للوسيط.
   */
  findByIdLeanForAuth(id) {
    return User.findById(id).select('_id role accountStatus').lean();
  }

  findByIdWithFcmToken(id) {
    return User.findById(id).select('+fcmToken');
  }

  findByIdLean(id) {
    return User.findById(id).lean();
  }

  findEmailsByIds(ids) {
    if (!ids?.length) {
      return Promise.resolve([]);
    }
    return User.find({ _id: { $in: ids } }).select('_id email').lean();
  }

  findSummariesByIds(ids) {
    if (!ids?.length) {
      return Promise.resolve([]);
    }
    return User.find({ _id: { $in: ids } }).select('_id email fullName').lean();
  }

  findIdsByRole(role) {
    return User.find({ role }).select('_id').lean().then((rows) => rows.map((r) => r._id));
  }

  updateRoleById(id, role) {
    return User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true }).lean();
  }

  findPhoneWhatsappByIds(ids) {
    if (!ids?.length) {
      return Promise.resolve([]);
    }
    return User.find({ _id: { $in: ids } }).select('_id phoneWhatsapp').lean();
  }

  updateFcmTokenById(id, fcmToken) {
    return User.findByIdAndUpdate(id, { fcmToken }, { new: true, runValidators: true });
  }

  findByIdWithPassword(id) {
    return User.findById(id).select('+password');
  }

  findByIdWithPasswordResetFields(id) {
    return User.findById(id).select(
      '+passwordReset.verificationToken +passwordReset.verificationTokenExpires'
    );
  }

  findByEmail(email) {
    return User.findOne({ email: email.toLowerCase().trim() });
  }

  findByEmailWithPassword(email) {
    return User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  }

  findByEmailWithPasswordResetToken(email) {
    return User.findOne({ email: email.toLowerCase().trim() }).select(
      '+passwordReset.verificationToken +passwordReset.verificationTokenExpires'
    );
  }

  findByEmailWithVerificationToken(email) {
    return User.findOne({ email: email.toLowerCase().trim() }).select(
      '+verification.email.verificationToken +verification.email.verificationTokenExpires'
    );
  }

  findByGoogleId(googleId) {
    return User.findOne({ googleId });
  }

  create(payload) {
    return User.create(payload);
  }

  createLocalVerifiedUser(profile) {
    const email = profile.email.toLowerCase().trim();
    return User.create({
      fullName: profile.fullName,
      email,
      role: 'user',
      location: profile.location ?? null,
      birthDate: profile.birthDate,
      gender: profile.gender ?? undefined,
      authProvider: 'local',
      password: null,
      verification: {
        email: {
          isVerified: true,
          verificationToken: null,
          verificationTokenExpires: null,
        },
        whatsapp: {
          phoneNumber: null,
          isVerified: false,
          verificationToken: null,
          verificationTokenExpires: null,
        },
      },
    });
  }

  createGoogleUser(payload) {
    const { fullName, email, googleId, profileImageUrl } = payload;
    return User.create({
      fullName,
      email: email.toLowerCase().trim(),
      googleId,
      authProvider: 'google',
      profileImageUrl: profileImageUrl ?? null,
      role: 'user',
      verification: {
        email: {
          isVerified: true,
          verificationToken: null,
          verificationTokenExpires: null,
        },
      },
    });
  }

  updateProfileImageById(id, profileImageUrl) {
    return User.findByIdAndUpdate(
      id,
      { profileImageUrl },
      { new: true, runValidators: true }
    );
  }

  updateProfileById(id, payload) {
    return User.findByIdAndUpdate(
      id,
      payload,
      { new: true, runValidators: true }
    );
  }

  updateAccountStatusById(id, accountStatus) {
    return User.findByIdAndUpdate(
      id,
      { accountStatus },
      { new: true, runValidators: true }
    );
  }

  updatePasswordById(id, hashedPassword) {
    return User.findByIdAndUpdate(
      id,
      { password: hashedPassword },
      { new: true, runValidators: true }
    );
  }

  resetPasswordById(id, hashedPassword) {
    return User.findByIdAndUpdate(
      id,
      {
        password: hashedPassword,
        'passwordReset.verificationToken': null,
        'passwordReset.verificationTokenExpires': null,
      },
      { new: true, runValidators: true }
    );
  }

  linkGoogleAuthById(id, googleData) {
    return User.findByIdAndUpdate(
      id,
      {
        googleId: googleData.googleId,
        profileImageUrl: googleData.profileImageUrl ?? null,
        fullName: googleData.fullName ?? undefined,
        'verification.email.isVerified': true,
        'verification.email.verificationToken': null,
        'verification.email.verificationTokenExpires': null,
      },
      { new: true, runValidators: true }
    );
  }

  markEmailVerifiedAndClearToken(userId) {
    return User.findByIdAndUpdate(
      userId,
      {
        'verification.email.isVerified': true,
        'verification.email.verificationToken': null,
        'verification.email.verificationTokenExpires': null,
      },
      { new: true, runValidators: true }
    );
  }

  deleteById(id) {
    return User.findByIdAndDelete(id);
  }

  paginate(filter, options) {
    return User.paginate(filter, options);
  }

  updatePasswordResetToken(id, tokenHash, expires) {
    return User.findByIdAndUpdate(
      id,
      {
        'passwordReset.verificationToken': tokenHash,
        'passwordReset.verificationTokenExpires': expires,
      },
      { new: true, runValidators: true }
    );
  }

  updateEmailVerificationToken(id, tokenHash, expires) {
    return User.findByIdAndUpdate(
      id,
      {
        'verification.email.isVerified': false,
        'verification.email.verificationToken': tokenHash,
        'verification.email.verificationTokenExpires': expires,
      },
      { new: true, runValidators: true }
    );
  }
}

module.exports = UserRepository;
