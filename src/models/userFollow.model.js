const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const userFollowSchema = new mongoose.Schema(
  {
    followerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    followeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

userFollowSchema.index({ followerId: 1, followeeId: 1 }, { unique: true });
userFollowSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('UserFollow', userFollowSchema);
