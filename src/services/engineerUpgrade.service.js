const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');

class EngineerUpgradeService {
  constructor({
    engineerUpgradeRequestRepository,
    companyRepository,
    userRepository,
    engineerRepository,
    engineerService,
    notificationService,
    notificationPushService,
  }) {
    this.engineerUpgradeRequestRepository = engineerUpgradeRequestRepository;
    this.companyRepository = companyRepository;
    this.userRepository = userRepository;
    this.engineerRepository = engineerRepository;
    this.engineerService = engineerService;
    this.notificationService = notificationService;
    this.notificationPushService = notificationPushService;
  }

  async _getActiveCompanyForOwner(ownerUserId) {
    const company = await this.companyRepository.findByUserId(ownerUserId);
    if (!company) {
      throw new AppError('Company not found', 404);
    }
    if (company.status !== 'active') {
      throw new AppError('Your company account is not active yet', 403);
    }
    return company;
  }

  async _enrichRequestPage(result) {
    if (!result?.docs?.length) {
      return result;
    }

    const userIds = new Set();
    const companyIds = new Set();
    for (const doc of result.docs) {
      userIds.add(String(doc.userId));
      userIds.add(String(doc.requestedByUserId));
      companyIds.add(String(doc.companyId));
    }

    const [users, companies] = await Promise.all([
      this.userRepository.findSummariesByIds([...userIds]),
      Promise.all([...companyIds].map((id) => this.companyRepository.findById(id))),
    ]);

    const userById = new Map(users.map((u) => [String(u._id), u]));
    const companyById = new Map(companies.filter(Boolean).map((c) => [String(c._id), c]));

    return {
      ...result,
      docs: result.docs.map((doc) => {
        const targetUser = userById.get(String(doc.userId));
        const requester = userById.get(String(doc.requestedByUserId));
        const company = companyById.get(String(doc.companyId));
        return {
          ...doc,
          targetUser: targetUser
            ? {
                _id: targetUser._id,
                email: targetUser.email,
                fullName: targetUser.fullName,
              }
            : null,
          requestedBy: requester
            ? {
                _id: requester._id,
                email: requester.email,
                fullName: requester.fullName,
              }
            : null,
          company: company
            ? {
                _id: company._id,
                companyName: company.companyName,
                ownerName: company.ownerName,
              }
            : null,
        };
      }),
    };
  }

  async requestUpgrade(actorId, actorRole, payload) {
    if (actorRole !== 'company') {
      throw new AppError('Only company accounts can request engineer upgrades', 403);
    }
    assertValidObjectId(actorId);

    const company = await this._getActiveCompanyForOwner(actorId);

    const targetUser = await this.userRepository.findByEmail(payload.email);
    if (!targetUser) {
      throw new AppError('No user found with this email', 404);
    }
    const targetUserId = String(targetUser._id);
    if (targetUser.role !== 'user') {
      throw new AppError('Only regular user accounts can be upgraded to engineer', 400);
    }
    if (targetUser.accountStatus === 'suspended') {
      throw new AppError('This user account is suspended', 400);
    }

    const existingEngineer = await this.engineerRepository.findByUserId(targetUserId);
    if (existingEngineer) {
      throw new AppError('This user already has an engineer profile', 409);
    }

    const pending = await this.engineerUpgradeRequestRepository.findPendingByUserAndCompany(
      targetUserId,
      company._id
    );
    if (pending) {
      throw new AppError('A pending engineer upgrade request already exists for this user', 409);
    }

    let request;
    try {
      request = await this.engineerUpgradeRequestRepository.create({
        userId: targetUserId,
        companyId: company._id,
        requestedByUserId: actorId,
        status: 'pending_review',
      });
    } catch (err) {
      if (err?.code === 11000) {
        throw new AppError('A pending engineer upgrade request already exists for this user', 409);
      }
      throw err;
    }

    const companyOwner = await this.userRepository.findByIdLean(actorId);

    const userNoticeBody =
      'Your account has been requested to be changed to Engineer. You must log in to the application and upload the necessary information (years of experience and certificate).';

    if (targetUser.email) {
      await this.notificationService.sendEngineerUpgradeUserNotice({
        to: targetUser.email,
        fullName: targetUser.fullName,
      });
    }

    await this.notificationPushService.sendNotification(targetUser._id, {
      type: 'engineer_upgrade_requested',
      title: 'Engineer role upgrade requested',
      body: userNoticeBody,
      relatedId: request._id,
      relatedModel: 'EngineerUpgradeRequest',
    });

    if (companyOwner?.email) {
      await this.notificationService.sendEngineerUpgradeCompanyAck({
        to: companyOwner.email,
        companyName: company.companyName || company.ownerName,
      });
    }

    const adminIds = await this.userRepository.findIdsByRole('admin');
    const targetLabel = targetUser.fullName || targetUser.email || 'A user';
    const companyLabel = company.companyName || company.ownerName || 'A company';

    await Promise.all(
      adminIds.map((adminId) =>
        this.notificationPushService.sendNotification(adminId, {
          type: 'engineer_upgrade_request',
          title: 'Engineer upgrade request',
          body: `${companyLabel} requested to upgrade ${targetLabel} to Engineer.`,
          relatedId: request._id,
          relatedModel: 'EngineerUpgradeRequest',
        })
      )
    );

    return {
      request,
      message: 'Your request has been sent successfully. Please wait for admin approval.',
    };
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

    const result = await this.engineerUpgradeRequestRepository.paginate(filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      lean: true,
    });

    return this._enrichRequestPage(result);
  }

  async approveRequest(actorRole, id) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    assertValidObjectId(id);

    const request = await this.engineerUpgradeRequestRepository.findById(id);
    if (!request) {
      throw new AppError('Engineer upgrade request not found', 404);
    }
    if (request.status !== 'pending_review') {
      throw new AppError('Only pending_review requests can be approved', 400);
    }

    const targetUser = await this.userRepository.findByIdLean(request.userId);
    if (!targetUser) {
      throw new AppError('Target user not found', 404);
    }
    if (targetUser.role !== 'user') {
      throw new AppError('Target user is no longer a regular user account', 400);
    }

    const existingEngineer = await this.engineerRepository.findByUserId(request.userId);
    if (existingEngineer) {
      throw new AppError('Target user already has an engineer profile', 409);
    }

    await this.userRepository.updateRoleById(request.userId, 'engineer');

    let engineer;
    try {
      engineer = await this.engineerService.createProfileForUser({
        userId: request.userId,
        companyId: request.companyId,
      });
    } catch (err) {
      await this.userRepository.updateRoleById(request.userId, 'user');
      throw err;
    }

    const updated = await this.engineerUpgradeRequestRepository.updateById(id, {
      status: 'approved',
      rejectionReason: null,
    });

    const approveBody =
      'Your engineer upgrade was approved and you have been registered in the engineering department. Sign in to update your profile details if needed.';

    await this.notificationPushService.sendNotification(request.userId, {
      type: 'engineer_upgrade_approved',
      title: 'Engineer upgrade approved',
      body: approveBody,
      relatedId: updated._id,
      relatedModel: 'EngineerUpgradeRequest',
    });

    if (request.requestedByUserId) {
      await this.notificationPushService.sendNotification(request.requestedByUserId, {
        type: 'engineer_upgrade_approved',
        title: 'Engineer upgrade approved',
        body: 'The admin approved your engineer upgrade request.',
        relatedId: updated._id,
        relatedModel: 'EngineerUpgradeRequest',
      });
    }

    return { request: updated, engineer };
  }

  async rejectRequest(actorRole, id, reason) {
    if (actorRole !== 'admin') {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    assertValidObjectId(id);

    const request = await this.engineerUpgradeRequestRepository.findById(id);
    if (!request) {
      throw new AppError('Engineer upgrade request not found', 404);
    }
    if (request.status !== 'pending_review') {
      throw new AppError('Only pending_review requests can be rejected', 400);
    }

    const rejectionReason =
      reason && String(reason).trim()
        ? String(reason).trim().slice(0, 2000)
        : 'Rejected by administrator';

    const updated = await this.engineerUpgradeRequestRepository.updateById(id, {
      status: 'rejected',
      rejectionReason,
    });

    const [targetUser, requester] = await Promise.all([
      this.userRepository.findByIdLean(request.userId),
      this.userRepository.findByIdLean(request.requestedByUserId),
    ]);

    const notifyBody = `Reason: ${rejectionReason}`;

    if (requester?._id) {
      await this.notificationPushService.sendNotification(requester._id, {
        type: 'engineer_upgrade_rejected',
        title: 'Engineer upgrade request rejected',
        body: notifyBody,
        relatedId: updated._id,
        relatedModel: 'EngineerUpgradeRequest',
      });
    }

    if (targetUser?._id) {
      await this.notificationPushService.sendNotification(targetUser._id, {
        type: 'engineer_upgrade_rejected',
        title: 'Engineer upgrade request rejected',
        body: notifyBody,
        relatedId: updated._id,
        relatedModel: 'EngineerUpgradeRequest',
      });
    }

    return updated;
  }
}

module.exports = EngineerUpgradeService;
