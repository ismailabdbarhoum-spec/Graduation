const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const { enrichProductsWithBooking } = require('../shared/utils/enrichProductBooking');

class CompanyService {
  constructor({
    companyRepository,
    userRepository,
    cloudinaryStorageService,
    engineerRepository,
    productRepository,
    reservationRepository,
  }) {
    this.companyRepository = companyRepository;
    this.userRepository = userRepository;
    this.cloudinaryStorageService = cloudinaryStorageService;
    this.engineerRepository = engineerRepository;
    this.productRepository = productRepository;
    this.reservationRepository = reservationRepository;
  }

  async _withEmail(company) {
    if (!company) {
      return null;
    }

    const user = await this.userRepository.findByIdLean(company.userId);
    return {
      ...company,
      email: user?.email ?? null,
    };
  }

  async _withEmailMany(companies) {
    if (!companies?.length) {
      return [];
    }

    const userIds = [...new Set(companies.map((company) => String(company.userId)))];
    const users = await this.userRepository.findEmailsByIds(userIds);
    const emailByUserId = new Map(users.map((user) => [String(user._id), user.email]));

    return companies.map((company) => ({
      ...company,
      email: emailByUserId.get(String(company.userId)) ?? null,
    }));
  }

  async createCompany(actorId, actorRole, payload) {
    assertValidObjectId(actorId);
    if (actorRole !== 'company' && actorRole !== 'admin') {
      throw new AppError('Only company owners can create a company', 403);
    }

    const duplicate = await this.companyRepository.findByUserId(actorId);
    if (duplicate) {
      throw new AppError('You already have a company', 409);
    }

    const ownerLabel = payload.ownerName.trim();
    const company = await this.companyRepository.create({
      userId: actorId,
      companyName: ownerLabel,
      ownerName: ownerLabel,
      address: payload.address,
      phone: payload.phone,
      description: payload.description ?? null,
      dateOfEstablishment: new Date(payload.dateOfEstablishment),
      status: 'active',
    });

    const plain = company.toObject ? company.toObject() : company;
    return this._withEmail(plain);
  }

  async getMyCompany(userId) {
    assertValidObjectId(userId);
    const company = await this.companyRepository.findByUserId(userId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }
    return this._withEmail(company);
  }

  async updateMyCompany(userId, role, companyId, payload) {
    assertValidObjectId(userId);
    assertValidObjectId(companyId);
    const company = await this.companyRepository.findOneByIdAndUserId(companyId, userId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }
    if (role !== 'company' && role !== 'admin' && role !== 'engineer') {
      throw new AppError('Not authorized', 403);
    }

    const updated = await this.companyRepository.updateById(companyId, {
      ownerName: payload.ownerName ?? company.ownerName,
      address: payload.address ?? company.address,
      phone: payload.phone ?? company.phone,
      description:
        payload.description !== undefined ? payload.description : company.description,
      dateOfEstablishment:
        payload.dateOfEstablishment !== undefined
          ? new Date(payload.dateOfEstablishment)
          : company.dateOfEstablishment,
      subscription:
        payload.subscription != null
          ? { ...(company.subscription || {}), ...payload.subscription }
          : company.subscription,
    });

    return this._withEmail(updated);
  }

  async uploadLogo(userId, role, companyId, file) {
    assertValidObjectId(userId);
    assertValidObjectId(companyId);

    if (role !== 'company' && role !== 'admin') {
      throw new AppError('Not authorized', 403);
    }

    const company = await this.companyRepository.findOneByIdAndUserId(companyId, userId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }

    if (!file?.buffer) {
      throw new AppError('Image file is required', 400);
    }

    if (company.logo) {
      await this.cloudinaryStorageService.destroyByUrl(company.logo);
    }

    const { url } = await this.cloudinaryStorageService.uploadImageBuffer(file.buffer, {
      folder: 'companies/logos',
    });

    const updated = await this.companyRepository.updateLogoById(companyId, url);
    return this._withEmail(updated);
  }

  async uploadMyLogo(userId, role, file) {
    assertValidObjectId(userId);

    const company = await this.companyRepository.findByUserId(userId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }

    return this.uploadLogo(userId, role, company._id, file);
  }

  async listCompanies(query) {
    const { page = 1, limit = 10 } = query;
    const result = await this.companyRepository.paginate(
      {
        $or: [{ status: 'active' }, { status: { $exists: false } }],
      },
      { page, limit, sort: { createdAt: -1 }, lean: true }
    );

    return {
      ...result,
      docs: await this._withEmailMany(result.docs),
    };
  }

  async _assertCompanyExists(companyId) {
    const company = await this.companyRepository.findById(companyId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }
    return company;
  }

  async getEngineers(companyId) {
    assertValidObjectId(companyId);
    await this._assertCompanyExists(companyId);

    const engineers = await this.engineerRepository.findByCompanyId(companyId);
    if (!engineers.length) {
      return [];
    }

    const userIds = engineers.map((engineer) => engineer.userId);
    const users = await this.userRepository.findPhoneWhatsappByIds(userIds);
    const phoneByUserId = new Map(
      users.map((user) => [String(user._id), user.phoneWhatsapp ?? null])
    );

    return engineers.map((engineer) => ({
      ...engineer,
      phoneWhatsapp: phoneByUserId.get(String(engineer.userId)) ?? null,
    }));
  }

  async getProducts(companyId) {
    assertValidObjectId(companyId);
    await this._assertCompanyExists(companyId);
    const products = await this.productRepository.findByCompanyId(companyId);
    return enrichProductsWithBooking(this.reservationRepository, products);
  }

}

module.exports = CompanyService;
