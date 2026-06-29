const Admin = require('../models/admin.model');

class AdminRepository {
  create(data) {
    return Admin.create(data);
  }

  findByUserId(userId) {
    return Admin.findOne({ userId }).lean();
  }

  updateByUserId(userId, data) {
    return Admin.findOneAndUpdate({ userId }, data, { new: true, runValidators: true }).lean();
  }

  upsertByUserId(userId, data) {
    return Admin.findOneAndUpdate(
      { userId },
      { $set: data, $setOnInsert: { userId } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  }

  deleteByUserId(userId) {
    return Admin.deleteMany({ userId });
  }
}

module.exports = AdminRepository;
