const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const companySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: 300,
      default: null,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    logo: {
      type: String,
      default: null,
    },
    documentUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      required: true,
      enum: ['pending_review', 'approved', 'rejected', 'payment_pending', 'active'],
      default: 'active',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
    dateOfEstablishment: {
      type: Date,
      default: null,
    },
    subscription: {
      plan: {
        type: String,
        trim: true,
        default: 'free',
        maxlength: 64,
      },
      startDate: {
        type: Date,
        default: null,
      },
      endDate: {
        type: Date,
        default: null,
      },
    },
  },
  { timestamps: true }
);

companySchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Company', companySchema);
