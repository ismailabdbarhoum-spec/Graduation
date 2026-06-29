const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const engineerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      max: 80,
      default: 0,
    },
    specialization: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    engineerDetails: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    certificate: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
    },
  },
  { timestamps: true }
);

engineerSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Engineer', engineerSchema);
