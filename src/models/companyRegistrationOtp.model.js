const mongoose = require('mongoose');

const companyRegistrationOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
      unique: true,
    },
    verificationToken: {
      type: String,
      required: true,
      select: false,
    },
    verificationTokenExpires: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanyRegistrationOtp', companyRegistrationOtpSchema);
