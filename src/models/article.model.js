const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const articleSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

articleSchema.index({ authorId: 1, createdAt: -1 });
articleSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Article', articleSchema);
