const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const productSchema = new mongoose.Schema(
  {
    ownerModel: {
      type: String,
      enum: ['Company', 'User'],
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'ownerModel',
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    condition: {
      type: String,
      enum: ['new', 'used', 'like_new', 'good', 'fair'],
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'sold', 'reserved', 'hidden'],
      default: 'draft',
      index: true,
    },
    images: {
      type: [String],
      default: [],
      validate: [(arr) => arr.length <= 12, 'Too many images'],
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, status: 1 });
productSchema.index({ ownerModel: 1, ownerId: 1 });
productSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Product', productSchema);
