const mongoose = require('mongoose');
const AppError = require('../errors/AppError');

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user id', 400);
  }
}

module.exports = assertValidObjectId;
