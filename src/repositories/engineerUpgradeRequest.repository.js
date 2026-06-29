const EngineerUpgradeRequest = require('../models/engineerUpgradeRequest.model');

class EngineerUpgradeRequestRepository {
  create(data) {
    return EngineerUpgradeRequest.create(data);
  }

  findById(id) {
    return EngineerUpgradeRequest.findById(id).lean();
  }

  findPendingByUserAndCompany(userId, companyId) {
    return EngineerUpgradeRequest.findOne({
      userId,
      companyId,
      status: 'pending_review',
    }).lean();
  }

  updateById(id, data) {
    return EngineerUpgradeRequest.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).lean();
  }

  paginate(filter, options) {
    return EngineerUpgradeRequest.paginate(filter, options);
  }
}

module.exports = EngineerUpgradeRequestRepository;
