const Engineer = require('../models/engineer.model');

class EngineerRepository {
  create(data) {
    return Engineer.create(data);
  }

  findById(id) {
    return Engineer.findById(id).lean();
  }

  findByUserId(userId) {
    return Engineer.findOne({ userId }).lean();
  }

  findByCompanyId(companyId) {
    return Engineer.find({ companyId }).sort({ createdAt: -1 }).lean();
  }

  updateById(id, data) {
    return Engineer.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  paginate(filter, options) {
    return Engineer.paginate(filter, options);
  }

  deleteByUserId(userId) {
    return Engineer.deleteMany({ userId });
  }
}

module.exports = EngineerRepository;
