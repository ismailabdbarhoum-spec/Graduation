const AppError = require('../utils/appError');
const sanitizeUser = require('../utils/sanitizeUser');
const assertValidObjectId = require('../utils/assertValidObjectId');
const {
  splitUserProfilePayload,
  hasDefinedFields,
} = require('../shared/utils/profileUpdateFields');

class UserService {
  constructor({
    userRepository,
    passwordService,
    cloudinaryStorageService,
    companyRepository,
    engineerRepository,
    engineerService,
    adminRepository,
    productRepository,
  }) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.cloudinaryStorageService = cloudinaryStorageService;
    this.companyRepository = companyRepository;
    this.engineerRepository = engineerRepository;
    this.engineerService = engineerService;
    this.adminRepository = adminRepository;
    this.productRepository = productRepository;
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

  async _applyAdminProfileUpdate(userId, adminUpdate) {
    if (!hasDefinedFields(adminUpdate)) {
      return null;
    }

    return this.adminRepository.upsertByUserId(userId, adminUpdate);
  }

  async getCurrentUser(userId) {
    assertValidObjectId(userId);

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const data = sanitizeUser(user);

    if (user.role === 'admin') {
      const admin = await this.adminRepository.findByUserId(userId);
      if (admin) {
        return { user: data, admin };
      }
    }

    return data;
  }

  async updateCurrentUser(userId, payload) {
    assertValidObjectId(userId);

    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new AppError('User not found', 404);
    }

    const { user: userUpdate, admin: adminUpdate } = splitUserProfilePayload(payload);

    if (!hasDefinedFields(userUpdate) && !hasDefinedFields(adminUpdate)) {
      throw new AppError('At least one field is required', 400);
    }

    if (hasDefinedFields(adminUpdate) && existing.role !== 'admin') {
      throw new AppError('Admin profile fields are only allowed for admin accounts', 400);
    }

    const updatedUser = await this._applyUserProfileUpdate(userId, userUpdate);
    const admin = await this._applyAdminProfileUpdate(userId, adminUpdate);

    const user =
      updatedUser ?? sanitizeUser(await this.userRepository.findById(userId));

    if (admin) {
      return { user, admin };
    }

    return user;
  }

  async changePassword(userId, oldPassword, newPassword) {
    assertValidObjectId(userId);

    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user || !user.password) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await this.passwordService.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedPassword = await this.passwordService.hash(newPassword);
    await this.userRepository.updatePasswordById(userId, hashedPassword);

    return { message: 'Password changed successfully' };
  }

  async uploadProfilePicture(userId, file) {
    assertValidObjectId(userId);

    if (!file?.buffer) {
      throw new AppError('Image file is required', 400);
    }

    const existing = await this.userRepository.findById(userId);
    if (existing?.profileImageUrl) {
      await this.cloudinaryStorageService.destroyByUrl(existing.profileImageUrl);
    }

    const uploadResult = await this.cloudinaryStorageService.uploadImageBuffer(
      file.buffer,
      { folder: 'profiles' }
    );

    const secureUrl = uploadResult?.url || uploadResult?.secure_url;
    if (!secureUrl) {
      throw new AppError('Image upload did not return a URL', 502);
    }

    const user = await this.userRepository.updateProfileImageById(userId, secureUrl);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return { imageUrl: user.profileImageUrl };
  }

  async updateFcmToken(userId, fcmToken) {
    assertValidObjectId(userId);
    const token = fcmToken === undefined || fcmToken === '' ? null : fcmToken;
    await this.userRepository.updateFcmTokenById(userId, token);
    return { message: 'FCM token updated' };
  }

  async updateAccountStatusForAdmin(adminId, targetUserId, accountStatus) {
    assertValidObjectId(adminId);
    assertValidObjectId(targetUserId);

    if (!['active', 'suspended'].includes(accountStatus)) {
      throw new AppError('Invalid account status', 400);
    }

    if (String(adminId) === String(targetUserId) && accountStatus === 'suspended') {
      throw new AppError('Admins cannot suspend their own account', 400);
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new AppError('User not found', 404);
    }

    const user = await this.userRepository.updateAccountStatusById(targetUserId, accountStatus);
    const action = accountStatus === 'active' ? 'activated' : 'suspended';

    return {
      user: sanitizeUser(user),
      message: `Account ${action} successfully`,
    };
  }

  async deleteAccountForAdmin(adminId, targetUserId) {
    assertValidObjectId(adminId);
    assertValidObjectId(targetUserId);

    if (String(adminId) === String(targetUserId)) {
      throw new AppError('Admins cannot delete their own account from the admin panel', 400);
    }

    return this.deleteAccount(targetUserId, { adminAction: true });
  }

  /** Deletes user, engineer profile, and owned Company (logo cleanup); blocked if products remain. */
  async deleteAccount(userId, options = {}) {
    assertValidObjectId(userId);

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const uid = user._id;
    const company = await this.companyRepository.findByUserId(uid);

    if (company) {
      const companyProducts = await this.productRepository.countByCompanyOwner(company._id);
      if (companyProducts > 0) {
        throw new AppError(
          options.adminAction
            ? "Remove this account's company product listings before deleting the account"
            : 'Remove your company product listings before deleting your account',
          403
        );
      }
    }

    const userProducts = await this.productRepository.countByUserOwner(uid);
    if (userProducts > 0) {
      throw new AppError(
        options.adminAction
          ? "Remove this account's product listings before deleting the account"
          : 'Remove your product listings before deleting your account',
        403
      );
    }

    if (user.profileImageUrl) {
      await this.cloudinaryStorageService.destroyByUrl(user.profileImageUrl).catch(() => {});
    }

    if (company?._id) {
      if (company.logo) {
        await this.cloudinaryStorageService.destroyByUrl(company.logo).catch(() => {});
      }
      await this.companyRepository.deleteById(company._id);
    }

    await this.engineerRepository.deleteByUserId(uid);
    await this.adminRepository.deleteByUserId(uid);
    await this.userRepository.deleteById(uid);

    return { message: 'Account deleted successfully' };
  }

  _buildAdminAccountsFilter({ role, accountStatus, email }) {
    const filter = {};

    if (role) {
      filter.role = role;
    }

    if (accountStatus) {
      filter.accountStatus = accountStatus;
    }

    if (email) {
      const term = String(email).toLowerCase().trim();
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.email = { $regex: escaped, $options: 'i' };
    }

    return filter;
  }

  async getUsersForAdmin(query = {}) {
    const { page = 1, limit = 20, role, accountStatus, email } = query;
    const filter = this._buildAdminAccountsFilter({ role, accountStatus, email });

    const result = await this.userRepository.paginate(filter, {
      page: Number(page),
      limit: Math.min(Number(limit) || 20, 50),
      sort: { createdAt: -1 },
      lean: true,
    });

    return {
      ...result,
      docs: result.docs.map((user) => sanitizeUser(user)),
    };
  }

  async upgradeToEngineerForAdmin(adminId, targetUserId, payload = {}) {
    assertValidObjectId(adminId);
    assertValidObjectId(targetUserId);
    assertValidObjectId(payload.companyId);

    if (String(adminId) === String(targetUserId)) {
      throw new AppError('Admins cannot change their own role from this endpoint', 400);
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new AppError('User not found', 404);
    }

    if (targetUser.accountStatus === 'suspended') {
      throw new AppError('Cannot upgrade a suspended account', 400);
    }

    if (targetUser.role !== 'user') {
      throw new AppError('Only regular user accounts can be upgraded to engineer', 400);
    }

    const existingEngineer = await this.engineerRepository.findByUserId(targetUserId);
    if (existingEngineer) {
      throw new AppError('This user already has an engineer profile', 409);
    }

    await this.userRepository.updateRoleById(targetUserId, 'engineer');

    let engineer;
    try {
      engineer = await this.engineerService.createProfileForUser({
        userId: targetUserId,
        companyId: payload.companyId,
        yearsOfExperience: payload.yearsOfExperience,
        certificate: payload.certificate,
      });
    } catch (err) {
      await this.userRepository.updateRoleById(targetUserId, 'user');
      throw err;
    }

    const user = await this.userRepository.findById(targetUserId);

    return {
      user: sanitizeUser(user),
      engineer,
      message: 'Account upgraded and registered in the engineering department successfully',
    };
  }

  async upgradeToAdminForAdmin(adminId, targetUserId) {
    assertValidObjectId(adminId);
    assertValidObjectId(targetUserId);

    if (String(adminId) === String(targetUserId)) {
      throw new AppError('Admins cannot change their own role from this endpoint', 400);
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new AppError('User not found', 404);
    }

    if (targetUser.accountStatus === 'suspended') {
      throw new AppError('Cannot upgrade a suspended account', 400);
    }

    if (targetUser.role === 'admin') {
      throw new AppError('User is already an admin', 400);
    }

    if (targetUser.role === 'company') {
      throw new AppError('Company accounts cannot be upgraded to admin', 400);
    }

    if (!['user', 'engineer'].includes(targetUser.role)) {
      throw new AppError('This account cannot be upgraded to admin', 400);
    }

    const user = await this.userRepository.updateRoleById(targetUserId, 'admin');
    const admin = await this.adminRepository.upsertByUserId(targetUserId, {});

    return {
      user: sanitizeUser(user),
      admin,
      message: 'Account role upgraded to admin successfully',
    };
  }

  async changeRoleForAdmin(adminId, targetUserId, payload = {}) {
    assertValidObjectId(adminId);
    assertValidObjectId(targetUserId);

    const newRole = payload.role;
    if (!newRole) {
      throw new AppError('Role is required', 400);
    }

    if (String(adminId) === String(targetUserId)) {
      throw new AppError('Admins cannot change their own role from this endpoint', 400);
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new AppError('User not found', 404);
    }

    const previousRole = targetUser.role;

    if (previousRole === newRole) {
      throw new AppError('User already has this role', 400);
    }

    if (targetUser.accountStatus === 'suspended') {
      throw new AppError('Cannot change role for a suspended account', 400);
    }

    if (previousRole === 'company') {
      throw new AppError('Company accounts cannot have their role changed from this endpoint', 400);
    }

    if (previousRole === 'admin' && newRole !== 'admin') {
      throw new AppError('Admin accounts cannot be demoted from this endpoint', 400);
    }

    if (newRole === 'admin') {
      if (previousRole === 'admin') {
        throw new AppError('User is already an admin', 400);
      }
      if (!['user', 'engineer'].includes(previousRole)) {
        throw new AppError('This account cannot be assigned the admin role', 400);
      }
    }

    if (newRole === 'engineer') {
      assertValidObjectId(payload.companyId);
      const existingEngineer = await this.engineerRepository.findByUserId(targetUserId);
      if (existingEngineer) {
        throw new AppError('This user already has an engineer profile', 409);
      }
    }

    const user = await this.userRepository.updateRoleById(targetUserId, newRole);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    let engineer;
    let admin;

    try {
      if (newRole === 'engineer') {
        engineer = await this.engineerService.createProfileForUser({
          userId: targetUserId,
          companyId: payload.companyId,
          yearsOfExperience: payload.yearsOfExperience,
          certificate: payload.certificate,
        });
      } else if (previousRole === 'engineer' && newRole === 'user') {
        await this.engineerRepository.deleteByUserId(targetUserId);
      }

      if (newRole === 'admin') {
        admin = await this.adminRepository.upsertByUserId(targetUserId, {});
      } else if (previousRole === 'admin') {
        await this.adminRepository.deleteByUserId(targetUserId);
      }
    } catch (err) {
      await this.userRepository.updateRoleById(targetUserId, previousRole);
      throw err;
    }

    const response = {
      user: sanitizeUser(user),
      message: 'Account role changed successfully',
    };

    if (engineer) {
      response.engineer = engineer;
      response.message =
        'Account role changed and registered in the engineering department successfully';
    } else if (previousRole === 'engineer' && newRole === 'user') {
      response.message = 'Account role changed and engineer profile removed successfully';
    }

    if (admin) {
      response.admin = admin;
    }

    return response;
  }
}

module.exports = UserService;
