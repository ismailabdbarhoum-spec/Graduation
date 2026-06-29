const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');

function toPublicCompany(doc) {
  if (!doc) return null;
  const o = doc.toObject ? doc.toObject() : { ...doc };
  return o;
}

class CompanyAuthService {
  constructor({
    companyRepository,
    companyRegistrationOtpRepository,
    userRepository,
    passwordService,
    tokenService,
    notificationService,
    cloudinaryStorageService,
    companyOtpTtlMs,
    companyPaymentInstructions,
  }) {
    this.companyRepository = companyRepository;
    this.companyRegistrationOtpRepository = companyRegistrationOtpRepository;
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
    this.notificationService = notificationService;
    this.cloudinaryStorageService = cloudinaryStorageService;
    this.companyOtpTtlMs = companyOtpTtlMs;
    this.companyPaymentInstructions = companyPaymentInstructions;
  }

  getRegistrationInfo() {
    return {
      flow: [
        'Enter your company email and request a verification code.',
        'Confirm the OTP sent to your inbox.',
        'Submit company details, owner name, logo, a strong password, and your official verification document.',
        'Wait for admin review. When approved, you will receive payment instructions.',
        'After payment is confirmed by admin, you can sign in.',
      ],
      privacyPolicy: [
        'We collect company and contact data only to verify legitimacy and operate the platform.',
        'Uploaded documents are stored securely and accessed only by authorized reviewers.',
        'We do not sell company data. Retention follows applicable law and our data policy.',
        'By registering, you confirm you have authority to act for the company and consent to this processing.',
      ],
      documentGuidance: [
        'Provide a clear scan or PDF of company registration or equivalent proof of existence.',
        'Include board or authorized signatories where applicable.',
        'Accepted formats for the verification file: PDF, JPEG, PNG (≤10MB).',
        'Company logo: JPEG, PNG, or WebP (≤10MB), shown publicly in the app company list.',
      ],
      otpTtlMinutes: Math.round(this.companyOtpTtlMs / 60000),
    };
  }

  async assertEmailAvailableForCompany(normalizedEmail) {
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (!existingUser) {
      return;
    }

    if (existingUser.role !== 'company') {
      throw new AppError('This email is already registered as a user account', 409);
    }

    const co = await this.companyRepository.findByUserId(existingUser._id);
    if (!co) {
      throw new AppError('Account data is inconsistent. Please contact support', 409);
    }

    if (co.status === 'rejected') {
      await this.companyRepository.deleteById(co._id);
      await this.userRepository.deleteById(existingUser._id);
      return;
    }

    throw new AppError('A company account already exists for this email', 409);
  }

  async sendOtp(payload) {
    const { email } = payload;
    const normalized = email.toLowerCase().trim();
    await this.assertEmailAvailableForCompany(normalized);

    const verificationCode = this.tokenService.generateVerificationCode();
    const hashedCode = await this.tokenService.hashToken(verificationCode);
    const expiresAt = new Date(Date.now() + this.companyOtpTtlMs);

    await this.companyRegistrationOtpRepository.upsertByEmail(normalized, hashedCode, expiresAt);

    try {
      await this.notificationService.sendCompanyRegistrationOtp({
        to: normalized,
        companyEmail: normalized,
        token: verificationCode,
      });
    } catch (err) {
      await this.companyRegistrationOtpRepository.deleteByEmail(normalized);
      throw err;
    }

    return { message: 'Verification code sent to your company email' };
  }

  async verifyOtp(payload) {
    const { email, otp } = payload;
    const normalized = email.toLowerCase().trim();

    await this.assertEmailAvailableForCompany(normalized);

    const row = await this.companyRegistrationOtpRepository.findByEmailForVerify(normalized);
    if (
      !row?.verificationToken ||
      !row.verificationTokenExpires ||
      row.verificationTokenExpires.getTime() < Date.now()
    ) {
      throw new AppError('Invalid or expired verification code', 403);
    }

    const isMatch = await this.tokenService.compareToken(String(otp).trim(), row.verificationToken);
    if (!isMatch) {
      throw new AppError('Invalid or expired verification code', 403);
    }

    await this.companyRegistrationOtpRepository.deleteByEmail(normalized);
    const registrationToken = this.tokenService.createCompanyRegistrationToken(normalized);

    return {
      registrationToken,
      message: 'Email verified. Complete registration with your company details and document.',
    };
  }

  async register(payload, files) {
    const { registrationToken, companyName, ownerName, email, location, dateOfEstablishment, password } = payload;
    const documentFile = files?.document?.[0];
    const logoFile = files?.logo?.[0];
    let verified;
    try {
      verified = this.tokenService.verifyCompanyRegistrationToken(registrationToken);
    } catch {
      throw new AppError('Invalid or expired registration session. Request a new verification code.', 401);
    }

    const normalized = email.toLowerCase().trim();
    if (verified.email !== normalized) {
      throw new AppError('Email does not match verified session', 400);
    }

    await this.assertEmailAvailableForCompany(normalized);

    if (!documentFile?.buffer) {
      throw new AppError('Official verification document is required', 400);
    }
    if (!logoFile?.buffer) {
      throw new AppError('Company logo image is required', 400);
    }

    const hashedPassword = await this.passwordService.hash(password);
    const ownerTrim = ownerName.trim();
    const companyNameTrim = companyName.trim();

    let docUpload;
    let logoUpload;
    try {
      docUpload = await this.cloudinaryStorageService.uploadCompanyDocumentBuffer(documentFile.buffer, {
        mimetype: documentFile.mimetype,
      });
      logoUpload = await this.cloudinaryStorageService.uploadImageBuffer(logoFile.buffer, {
        folder: 'companies/logos',
      });
    } catch (err) {
      if (docUpload?.publicId) {
        await this.cloudinaryStorageService.destroyByPublicId(docUpload.publicId);
      }
      throw err;
    }

    let user;
    try {
      user = await this.userRepository.create({
        fullName: ownerTrim,
        email: normalized,
        role: 'company',
        password: hashedPassword,
        authProvider: 'local',
        location: location.trim(),
        verification: {
          email: {
            isVerified: true,
            verificationToken: null,
            verificationTokenExpires: null,
          },
          whatsapp: {
            phoneNumber: null,
            isVerified: false,
            verificationToken: null,
            verificationTokenExpires: null,
          },
        },
      });
    } catch (err) {
      await this.cloudinaryStorageService.destroyByPublicId(logoUpload.publicId);
      await this.cloudinaryStorageService.destroyByPublicId(docUpload.publicId);
      if (err?.code === 11000) {
        throw new AppError('This email is already registered', 409);
      }
      throw err;
    }

    try {
      const company = await this.companyRepository.create({
        userId: user._id,
        companyName: companyNameTrim,
        ownerName: ownerTrim,
        address: location.trim(),
        dateOfEstablishment: new Date(dateOfEstablishment),
        documentUrl: docUpload.url,
        logo: logoUpload.url,
        status: 'pending_review',
      });

      return {
        company: toPublicCompany(company),
        message: 'Your request has been sent successfully. Please wait for admin approval.',
      };
    } catch (err) {
      await this.cloudinaryStorageService.destroyByPublicId(logoUpload.publicId);
      await this.cloudinaryStorageService.destroyByPublicId(docUpload.publicId);
      await this.userRepository.deleteById(user._id);
      throw err;
    }
  }

  async listRequestsForAdmin(actorRole, query) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }

    const page = query.page != null ? Number(query.page) : 1;
    const limit = query.limit != null ? Number(query.limit) : 20;
    const filter = {};
    if (query.status) {
      filter.status = query.status;
    }

    return this.companyRepository.paginateRequests(filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      lean: true,
      populate: {
        path: 'userId',
        select: 'email',
      },
    });
  }

  async approveRequest(actorRole, id) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    assertValidObjectId(id);

    const company = await this.companyRepository.findById(id);
    if (!company) {
      throw new AppError('Company request not found', 404);
    }
    if (company.status !== 'pending_review') {
      throw new AppError('Only pending_review requests can be approved', 400);
    }

    const updated = await this.companyRepository.updateById(id, {
      status: 'payment_pending',
      rejectionReason: null,
    });

    const owner = await this.userRepository.findById(company.userId);
    if (owner?.email) {
      await this.notificationService.sendCompanyPaymentInstructions({
        to: owner.email,
        companyName: company.companyName || company.ownerName,
        instructionsHtml: this.companyPaymentInstructions,
      });
    }

    return updated;
  }

  async rejectRequest(actorRole, id, reason) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    assertValidObjectId(id);

    const company = await this.companyRepository.findById(id);
    if (!company) {
      throw new AppError('Company request not found', 404);
    }
    if (company.status !== 'pending_review') {
      throw new AppError('Only pending_review requests can be rejected', 400);
    }

    const rejectionReason =
      reason && String(reason).trim()
        ? String(reason).trim().slice(0, 2000)
        : 'Rejected by administrator';

    return this.companyRepository.updateById(id, {
      status: 'rejected',
      rejectionReason,
    });
  }

  async confirmPayment(actorRole, id, body) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    assertValidObjectId(id);

    const { plan } = body;
    const companyDoc = await this.companyRepository.findById(id);
    if (!companyDoc) {
      throw new AppError('Company request not found', 404);
    }
    if (companyDoc.status !== 'payment_pending') {
      throw new AppError('Only payment_pending accounts can be confirmed', 400);
    }

    const user = await this.userRepository.findById(companyDoc.userId);
    if (!user) {
      throw new AppError('Linked user not found', 404);
    }
    if (user.role !== 'company') {
      throw new AppError('Invalid company owner account', 400);
    }

    const now = new Date();
    let subscription;
    if (plan === 'free') {
      subscription = { plan: 'free', startDate: now, endDate: null };
    } else {
      const endDate = new Date(now);
      endDate.setMonth(endDate.getMonth() + 1);
      subscription = { plan: 'monthly', startDate: now, endDate };
    }

    return this.companyRepository.updateById(id, {
      status: 'active',
      subscription,
    });
  }
}

module.exports = CompanyAuthService;
