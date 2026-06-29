const CompanyRegistrationOtp = require('../models/companyRegistrationOtp.model');

class CompanyRegistrationOtpRepository {
  findByEmailForVerify(email) {
    return CompanyRegistrationOtp.findOne({ email: email.toLowerCase().trim() }).select(
      '+verificationToken'
    );
  }

  upsertByEmail(email, hashedOtp, expiresAt) {
    const normalized = email.toLowerCase().trim();
    return CompanyRegistrationOtp.findOneAndUpdate(
      { email: normalized },
      { email: normalized, verificationToken: hashedOtp, verificationTokenExpires: expiresAt },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  deleteByEmail(email) {
    return CompanyRegistrationOtp.deleteOne({ email: email.toLowerCase().trim() });
  }
}

module.exports = CompanyRegistrationOtpRepository;
