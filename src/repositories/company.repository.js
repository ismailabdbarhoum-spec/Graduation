const Company = require('../models/company.model');

class CompanyRepository {
  create(data) {
    return Company.create(data);
  }

  findById(id) {
    return Company.findById(id).lean();
  }

  findByUserId(userId) {
    return Company.findOne({ userId }).lean();
  }

  findOneByIdAndUserId(id, userId) {
    return Company.findOne({ _id: id, userId }).lean();
  }

  updateById(id, data) {
    return Company.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  updateLogoById(id, logoUrl) {
    return Company.findByIdAndUpdate(
      id,
      { logo: logoUrl },
      { new: true, runValidators: true }
    ).lean();
  }

  paginate(filter, options) {
    return Company.paginate(filter, options);
  }

  paginateRequests(filter, options) {
    return Company.paginate(filter, options);
  }

  deleteById(id) {
    return Company.findByIdAndDelete(id);
  }
}

module.exports = CompanyRepository;
