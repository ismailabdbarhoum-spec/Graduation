const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const engineerUpgradeRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    requestedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['pending_review', 'approved', 'rejected'],
      default: 'pending_review',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  { timestamps: true }
);

engineerUpgradeRequestSchema.index(
  { userId: 1, companyId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending_review' },
  }
);

engineerUpgradeRequestSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('EngineerUpgradeRequest', engineerUpgradeRequestSchema);
