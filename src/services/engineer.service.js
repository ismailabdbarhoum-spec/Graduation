const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const sanitizeUser = require('../utils/sanitizeUser');
const {
  splitEngineerProfilePayload,
  hasDefinedFields,
} = require('../shared/utils/profileUpdateFields');

class EngineerService {
  constructor({
    engineerRepository,
    companyRepository,
    cloudinaryStorageService,
    userRepository,
  }) {
    this.engineerRepository = engineerRepository;
    this.companyRepository = companyRepository;
    this.cloudinaryStorageService = cloudinaryStorageService;
    this.userRepository = userRepository;
  }

  async uploadCertificate(file) {
    if (!file) {
      return '';
    }
    const { url } = await this.cloudinaryStorageService.uploadCompanyDocumentBuffer(file.buffer, {
      folder: 'engineers/certificates',
      mimetype: file.mimetype,
    });
    return url;
  }

  async _applyUserProfileUpdate(userId, userUpdate) {
    if (!hasDefinedFields(userUpdate)) {
      return null;
    }

    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new AppError('User not found', 404);
    }

    if (userUpdate.email !== undefined) {
      const nextEmail = String(userUpdate.email).toLowerCase().trim();
      if (nextEmail !== existing.email) {
        const taken = await this.userRepository.findByEmail(nextEmail);
        if (taken && taken._id.toString() !== userId.toString()) {
          throw new AppError('Email is already in use', 409);
        }
        userUpdate.email = nextEmail;
        userUpdate['verification.email.isVerified'] = false;
      }
    }

    const user = await this.userRepository.updateProfileById(userId, userUpdate);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return sanitizeUser(user);
  }

  /**
   * Admin/system flow: link a user to a company in the Engineers collection (role should already be `engineer`).
   */
  async createProfileForUser({ userId, companyId, yearsOfExperience = 0, certificate = '' }) {
    assertValidObjectId(userId);
    assertValidObjectId(companyId);

    const existing = await this.engineerRepository.findByUserId(userId);
    if (existing) {
      throw new AppError('Engineer profile already exists', 409);
    }

    const company = await this.companyRepository.findById(companyId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }
    if (company.status !== 'active') {
      throw new AppError('Company must be active to register engineers', 400);
    }

    const engineer = await this.engineerRepository.create({
      userId,
      companyId,
      yearsOfExperience: yearsOfExperience ?? 0,
      certificate: certificate ?? '',
    });

    return engineer.toObject ? engineer.toObject() : engineer;
  }

  async registerEngineer(actorId, actorRole, payload, certificateFile) {
    assertValidObjectId(actorId);
    if (actorRole !== 'engineer' && actorRole !== 'admin') {
      throw new AppError('Only engineers can create an engineer profile', 403);
    }

    assertValidObjectId(payload.companyId);
    const company = await this.companyRepository.findById(payload.companyId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }

    const existing = await this.engineerRepository.findByUserId(actorId);
    if (existing) {
      throw new AppError('Engineer profile already exists', 409);
    }

    const certificate = await this.uploadCertificate(certificateFile);

    const engineer = await this.engineerRepository.create({
      userId: actorId,
      companyId: payload.companyId,
      yearsOfExperience: payload.yearsOfExperience ?? 0,
      certificate,
    });

    return engineer.toObject ? engineer.toObject() : engineer;
  }

  async getMyProfile(userId) {
    assertValidObjectId(userId);

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const engineer = await this.engineerRepository.findByUserId(userId);
    if (!engineer) {
      throw new AppError('Engineer profile not found', 404);
    }

    return {
      user: sanitizeUser(user),
      engineer,
    };
  }

  async updateMyProfile(userId, payload, certificateFile) {
    assertValidObjectId(userId);

    const profile = await this.engineerRepository.findByUserId(userId);
    if (!profile) {
      throw new AppError('Engineer profile not found', 404);
    }

    const { user: userUpdate, engineer: engineerUpdate } = splitEngineerProfilePayload(payload);

    if (
      !hasDefinedFields(userUpdate) &&
      !hasDefinedFields(engineerUpdate) &&
      !certificateFile
    ) {
      throw new AppError('At least one field is required', 400);
    }

    const updatedUser = await this._applyUserProfileUpdate(userId, userUpdate);

    let certificate = profile.certificate;
    if (certificateFile) {
      certificate = await this.uploadCertificate(certificateFile);
      if (profile.certificate) {
        await this.cloudinaryStorageService.destroyByUrl(profile.certificate);
      }
    }

    const engineerPatch = { ...engineerUpdate };
    if (certificateFile) {
      engineerPatch.certificate = certificate;
    }

    let engineer = profile;
    if (hasDefinedFields(engineerPatch)) {
      engineer = await this.engineerRepository.updateById(profile._id, engineerPatch);
      if (!engineer) {
        throw new AppError('Engineer profile not found', 404);
      }
    }

    const user =
      updatedUser ?? sanitizeUser(await this.userRepository.findById(userId));

    return { user, engineer };
  }

  async listEngineers(query) {
    const { page = 1, limit = 10, companyId } = query;
    const filter = companyId ? { companyId } : {};
    return this.engineerRepository.paginate(filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      lean: true,
    });
  }
}

module.exports = EngineerService;
