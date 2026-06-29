const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const articleCommentSchema = new mongoose.Schema(
  {
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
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
    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true }
);

articleCommentSchema.index({ articleId: 1, createdAt: -1 });
articleCommentSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('ArticleComment', articleCommentSchema);
