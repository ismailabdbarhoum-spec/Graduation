const User = require('../models/user.model');
const Company = require('../models/company.model');
const Product = require('../models/product.model');
const Reservation = require('../models/reservation.model');
const ProductComment = require('../models/productComment.model');
const Like = require('../models/like.model');
const Article = require('../models/article.model');
const UserFollow = require('../models/userFollow.model');
const Engineer = require('../models/engineer.model');
const EngineerUpgradeRequest = require('../models/engineerUpgradeRequest.model');
const Notification = require('../models/notification.model');

// Recommended indexes:
// db.users.createIndex({ createdAt: 1 })
// db.users.createIndex({ role: 1, accountStatus: 1 })
// db.companies.createIndex({ status: 1 })
// db.companies.createIndex({ 'subscription.plan': 1 })
// db.products.createIndex({ status: 1, category: 1 })
// db.reservations.createIndex({ status: 1 })
// db.likes.createIndex({ targetType: 1 })
// db.engineers.createIndex({ companyId: 1 })
// db.engineerupgraderequests.createIndex({ status: 1 })
// db.notifications.createIndex({ isRead: 1 })

function startOfDayUtc(daysAgo) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d;
}

class StatisticsRepository {
  async getUserStats() {
    const growthSince = startOfDayUtc(29);

    const [total, byRole, byStatus, byAuthProvider, growth] = await Promise.all([
      User.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$accountStatus', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$authProvider', count: { $sum: 1 } } }]),
      User.aggregate([
        { $match: { createdAt: { $gte: growthSince } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return { total, byRole, byStatus, byAuthProvider, growth };
  }

  async getCompanyStats() {
    const [total, byStatus, byPlan, avgApprovalTime] = await Promise.all([
      Company.countDocuments(),
      Company.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Company.aggregate([
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $eq: ['$subscription.plan', 'free'] }, then: 'free' },
                  { case: { $eq: ['$subscription.plan', 'monthly'] }, then: 'monthly' },
                ],
                default: 'none',
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Company.aggregate([
        { $match: { status: 'active' } },
        {
          $project: {
            hours: {
              $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, 3600000],
            },
          },
        },
        { $group: { _id: null, avgHours: { $avg: '$hours' } } },
      ]),
    ]);

    return { total, byStatus, byPlan, avgApprovalTime };
  }

  async getMarketplaceStats() {
    const [
      productsTotal,
      productsByStatus,
      productsByCategory,
      reservationsTotal,
      reservationsByStatus,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, category: '$_id', count: 1 } },
      ]),
      Reservation.countDocuments(),
      Reservation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    return {
      productsTotal,
      productsByStatus,
      productsByCategory,
      reservationsTotal,
      reservationsByStatus,
    };
  }

  async getSocialStats() {
    const [
      productCommentsTotal,
      likesTotal,
      likesByTargetType,
      articlesTotal,
      topArticlesByLikes,
      topArticlesByComments,
      followsTotal,
    ] = await Promise.all([
      ProductComment.countDocuments(),
      Like.countDocuments(),
      Like.aggregate([{ $group: { _id: '$targetType', count: { $sum: 1 } } }]),
      Article.countDocuments(),
      Article.aggregate([
        { $sort: { likesCount: -1 } },
        { $limit: 5 },
        { $project: { _id: 1, title: 1, likesCount: 1, commentsCount: 1 } },
      ]),
      Article.aggregate([
        { $sort: { commentsCount: -1 } },
        { $limit: 5 },
        { $project: { _id: 1, title: 1, likesCount: 1, commentsCount: 1 } },
      ]),
      UserFollow.countDocuments(),
    ]);

    return {
      productCommentsTotal,
      likesTotal,
      likesByTargetType,
      articlesTotal,
      topArticlesByLikes,
      topArticlesByComments,
      followsTotal,
    };
  }

  async getEngineerStats() {
    const [
      total,
      upgradeRequestsTotal,
      upgradeRequestsByStatus,
      byCompany,
      averages,
    ] = await Promise.all([
      Engineer.countDocuments(),
      EngineerUpgradeRequest.countDocuments(),
      EngineerUpgradeRequest.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Engineer.aggregate([
        { $group: { _id: '$companyId', engineerCount: { $sum: 1 } } },
        { $sort: { engineerCount: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'companies',
            localField: '_id',
            foreignField: '_id',
            as: 'company',
          },
        },
        { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            companyId: '$_id',
            companyName: { $ifNull: ['$company.companyName', 'Unknown'] },
            engineerCount: 1,
          },
        },
      ]),
      Engineer.aggregate([
        {
          $group: {
            _id: null,
            avgYearsOfExperience: { $avg: '$yearsOfExperience' },
            avgRating: { $avg: '$rating' },
          },
        },
      ]),
    ]);

    return {
      total,
      upgradeRequestsTotal,
      upgradeRequestsByStatus,
      byCompany,
      averages,
    };
  }

  async getNotificationStats() {
    const [total, byReadStatus] = await Promise.all([
      Notification.countDocuments(),
      Notification.aggregate([
        {
          $group: {
            _id: { $cond: ['$isRead', 'read', 'unread'] },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    return { total, byReadStatus };
  }
}

module.exports = StatisticsRepository;
