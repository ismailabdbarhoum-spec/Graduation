const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const productCommentSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productCommentSchema.index({ productId: 1, createdAt: -1 });
productCommentSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('ProductComment', productCommentSchema);
