const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const reservationSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'expired', 'completed'],
      default: 'pending',
      index: true,
    },
    finalDecision: {
      type: String,
      enum: ['none', 'sold_to_user', 'declined', 'cancelled_by_buyer', 'cancelled_by_seller'],
      default: 'none',
    },
    reservedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

reservationSchema.index({ userId: 1, status: 1 });
reservationSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Reservation', reservationSchema);
