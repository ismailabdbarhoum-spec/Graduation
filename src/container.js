const env = require('./config/env');
const firebaseConfig = require('./infrastructure/firebase');
const cloudinary = require('./infrastructure/cloudinary');

const UserRepository = require('./repositories/user.repository');
const PendingUserRepository = require('./repositories/pendingUser.repository');
const NotificationRepository = require('./repositories/notification.repository');
const CompanyRepository = require('./repositories/company.repository');
const CompanyRegistrationOtpRepository = require('./repositories/companyRegistrationOtp.repository');
const EngineerRepository = require('./repositories/engineer.repository');
const AdminRepository = require('./repositories/admin.repository');
const EngineerUpgradeRequestRepository = require('./repositories/engineerUpgradeRequest.repository');
const ProductRepository = require('./repositories/product.repository');
const ProductCommentRepository = require('./repositories/productComment.repository');
const ReservationRepository = require('./repositories/reservation.repository');
const ArticleRepository = require('./repositories/article.repository');
const ArticleCommentRepository = require('./repositories/articleComment.repository');
const UserFollowRepository = require('./repositories/userFollow.repository');
const LikeRepository = require('./repositories/like.repository');

const PasswordService = require('./services/password.service');
const TokenService = require('./services/token.service');
const CloudinaryStorageService = require('./services/cloudinaryStorage.service');
const EmailChannel = require('./modules/notification/channels/email.channel');
const WhatsAppChannel = require('./modules/notification/channels/whatsapp.channel');
const NotificationService = require('./modules/notification/notification.service');
const NotificationPushService = require('./services/notificationPush.service');
const AuthService = require('./modules/auth/auth.service');
const UserService = require('./services/user.service');
const CompanyService = require('./services/company.service');
const CompanyAuthService = require('./services/companyAuth.service');
const EngineerService = require('./services/engineer.service');
const EngineerUpgradeService = require('./services/engineerUpgrade.service');
const ProductService = require('./services/product.service');
const ProductCommentService = require('./services/productComment.service');
const LikeService = require('./services/like.service');
const ReservationService = require('./services/reservation.service');
const ArticleService = require('./services/article.service');
const ArticleCommentService = require('./services/articleComment.service');
const UserFollowService = require('./services/userFollow.service');
const AppNotificationService = require('./services/appNotification.service');
const StatisticsRepository = require('./repositories/statistics.repository');
const StatisticsService = require('./services/statistics.service');

const { createAuthMiddleware } = require('./shared/middlewares/auth.middleware');

const userRepository = new UserRepository();
const pendingUserRepository = new PendingUserRepository();
const notificationRepository = new NotificationRepository();
const companyRepository = new CompanyRepository();
const companyRegistrationOtpRepository = new CompanyRegistrationOtpRepository();
const engineerRepository = new EngineerRepository();
const adminRepository = new AdminRepository();
const engineerUpgradeRequestRepository = new EngineerUpgradeRequestRepository();
const productRepository = new ProductRepository();
const productCommentRepository = new ProductCommentRepository();
const reservationRepository = new ReservationRepository();
const articleRepository = new ArticleRepository();
const articleCommentRepository = new ArticleCommentRepository();
const userFollowRepository = new UserFollowRepository();
const likeRepository = new LikeRepository();
const statisticsRepository = new StatisticsRepository();

const passwordService = new PasswordService({ saltRounds: 12 });
const tokenService = new TokenService({
  secret: env.jwt.secret,
  expiresIn: env.jwt.expiresIn,
  refreshSecret: env.jwt.refreshSecret,
  refreshExpiresIn: env.jwt.refreshExpiresIn,
  companyJwt: env.companyJwt,
});

const emailChannel = new EmailChannel({
  apiKey: env.resend.apiKey,
  from: env.resend.from,
  isProd: env.isProd,
});

const whatsappChannel = new WhatsAppChannel();
const notificationService = new NotificationService({
  channels: {
    email: emailChannel,
    whatsapp: whatsappChannel,
  },
});

const cloudinaryStorageService = new CloudinaryStorageService(cloudinary);

const notificationPushService = new NotificationPushService({
  userRepository,
  notificationRepository,
  getMessaging: () => firebaseConfig.getMessaging(),
});

const companyAuthService = new CompanyAuthService({
  companyRepository,
  companyRegistrationOtpRepository,
  userRepository,
  passwordService,
  tokenService,
  notificationService,
  cloudinaryStorageService,
  companyOtpTtlMs: env.companyAuth.otpTtlMs,
  companyPaymentInstructions: env.companyPaymentInstructions,
});

const companyService = new CompanyService({
  companyRepository,
  userRepository,
  cloudinaryStorageService,
  engineerRepository,
  productRepository,
  reservationRepository,
});

const engineerService = new EngineerService({
  engineerRepository,
  companyRepository,
  cloudinaryStorageService,
  userRepository,
});

const engineerUpgradeService = new EngineerUpgradeService({
  engineerUpgradeRequestRepository,
  companyRepository,
  userRepository,
  engineerRepository,
  engineerService,
  notificationService,
  notificationPushService,
});

const productService = new ProductService({
  productRepository,
  productCommentRepository,
  reservationRepository,
  companyRepository,
  cloudinaryStorageService,
});

const productCommentService = new ProductCommentService({
  productCommentRepository,
  productRepository,
  companyRepository,
  notificationPushService,
  userRepository,
});

const likeService = new LikeService({
  likeRepository,
  productCommentRepository,
  articleRepository,
  notificationPushService,
});

const reservationService = new ReservationService({
  reservationRepository,
  productRepository,
  companyRepository,
  notificationPushService,
});

const articleService = new ArticleService({
  articleRepository,
  cloudinaryStorageService,
});

const articleCommentService = new ArticleCommentService({
  articleCommentRepository,
  articleRepository,
  notificationPushService,
});

const userFollowService = new UserFollowService({
  userFollowRepository,
});

const appNotificationService = new AppNotificationService({
  notificationRepository,
});

const authService = new AuthService({
  userRepository,
  pendingUserRepository,
  passwordService,
  tokenService,
  notificationService,
  companyRepository,
  verificationTokenTtlMs: env.emailVerification.tokenTtlMs,
  pendingUserDocumentTtlMs: env.pendingUser.documentTtlMs,
  passwordResetTokenTtlMs: env.passwordReset.tokenTtlMs,
  googleClientId: env.google.clientId,
});

const userService = new UserService({
  userRepository,
  passwordService,
  cloudinaryStorageService,
  companyRepository,
  engineerRepository,
  engineerService,
  adminRepository,
  productRepository,
});

const statisticsService = new StatisticsService({ statisticsRepository });

const authMiddleware = createAuthMiddleware({ tokenService, userRepository });

module.exports = {
  userRepository,
  pendingUserRepository,
  notificationRepository,
  companyRepository,
  companyRegistrationOtpRepository,
  engineerRepository,
  engineerUpgradeRequestRepository,
  productRepository,
  productCommentRepository,
  reservationRepository,
  articleRepository,
  articleCommentRepository,
  userFollowRepository,
  likeRepository,
  passwordService,
  tokenService,
  notificationService,
  notificationPushService,
  cloudinaryStorageService,
  authService,
  userService,
  companyAuthService,
  companyService,
  engineerService,
  engineerUpgradeService,
  productService,
  productCommentService,
  likeService,
  reservationService,
  articleService,
  articleCommentService,
  userFollowService,
  appNotificationService,
  statisticsService,
  authMiddleware,
};
