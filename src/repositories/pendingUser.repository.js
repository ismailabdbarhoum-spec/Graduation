const PendingUser = require('../models/pendingUser.model');

function normalizeEmail(email) {
  return email.toLowerCase().trim();
}

class PendingUserRepository {
  findByEmail(email) {
    return PendingUser.findOne({ email: normalizeEmail(email) });
  }

  findByEmailWithVerificationSecrets(email) {
    return PendingUser.findOne({ email: normalizeEmail(email) }).select(
      '+emailVerificationToken +emailVerificationExpires'
    );
  }

  /**
   * Update or insert a pending registration keyed by normalized email (replaces prior pending signup).
   */
  upsertByEmail(email, payload) {
    const e = normalizeEmail(email);
    return PendingUser.findOneAndUpdate({ email: e }, { ...payload, email: e }, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
  }

  deleteByEmail(email) {
    return PendingUser.deleteOne({ email: normalizeEmail(email) });
  }
}

module.exports = PendingUserRepository;
