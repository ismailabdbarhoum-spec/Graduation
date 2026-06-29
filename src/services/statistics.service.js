function round2(value) {
  if (value == null || Number.isNaN(value)) {
    return 0;
  }
  return Math.round(value * 100) / 100;
}

function percent(part, whole) {
  if (!whole) {
    return 0;
  }
  return round2((part / whole) * 100);
}

function rowsToCountMap(rows, keys) {
  const map = Object.fromEntries(keys.map((key) => [key, 0]));
  for (const row of rows || []) {
    if (row._id != null && Object.prototype.hasOwnProperty.call(map, row._id)) {
      map[row._id] = row.count;
    }
  }
  return map;
}

function fillGrowthLast30Days(growthRows) {
  const countsByDate = new Map(
    (growthRows || []).map((row) => [row._id, row.count])
  );
  const result = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let offset = 29; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - offset);
    const date = day.toISOString().slice(0, 10);
    result.push({ date, count: countsByDate.get(date) || 0 });
  }

  return result;
}

class StatisticsService {
  constructor({ statisticsRepository }) {
    this.statisticsRepository = statisticsRepository;
  }

  async getUserStats() {
    const raw = await this.statisticsRepository.getUserStats();

    return {
      total: raw.total || 0,
      byRole: rowsToCountMap(raw.byRole, ['user', 'engineer', 'company', 'admin']),
      byStatus: rowsToCountMap(raw.byStatus, ['active', 'suspended']),
      byAuthProvider: rowsToCountMap(raw.byAuthProvider, ['local', 'google']),
      growth: fillGrowthLast30Days(raw.growth),
    };
  }

  async getCompanyStats() {
    const raw = await this.statisticsRepository.getCompanyStats();
    const avgHours = raw.avgApprovalTime?.[0]?.avgHours;

    return {
      total: raw.total || 0,
      byStatus: rowsToCountMap(raw.byStatus, [
        'pending_review',
        'approved',
        'rejected',
        'payment_pending',
        'active',
      ]),
      byPlan: rowsToCountMap(raw.byPlan, ['free', 'monthly', 'none']),
      avgApprovalTimeHours: round2(avgHours),
    };
  }

  async getMarketplaceStats() {
    const raw = await this.statisticsRepository.getMarketplaceStats();
    const reservationsByStatus = rowsToCountMap(raw.reservationsByStatus, [
      'pending',
      'accepted',
      'rejected',
      'cancelled',
      'expired',
      'completed',
    ]);
    const reservationsTotal = raw.reservationsTotal || 0;

    return {
      products: {
        total: raw.productsTotal || 0,
        byStatus: rowsToCountMap(raw.productsByStatus, [
          'draft',
          'active',
          'sold',
          'reserved',
          'hidden',
        ]),
        byCategory: raw.productsByCategory || [],
      },
      reservations: {
        total: reservationsTotal,
        byStatus: reservationsByStatus,
        completionRate: percent(reservationsByStatus.completed, reservationsTotal),
      },
    };
  }

  async getSocialStats() {
    const raw = await this.statisticsRepository.getSocialStats();

    return {
      productComments: { total: raw.productCommentsTotal || 0 },
      likes: {
        total: raw.likesTotal || 0,
        byTargetType: rowsToCountMap(raw.likesByTargetType, ['Article', 'ProductComment']),
      },
      articles: {
        total: raw.articlesTotal || 0,
        topByLikes: raw.topArticlesByLikes || [],
        topByComments: raw.topArticlesByComments || [],
      },
      follows: { total: raw.followsTotal || 0 },
    };
  }

  async getEngineerStats() {
    const raw = await this.statisticsRepository.getEngineerStats();
    const averages = raw.averages?.[0] || {};

    return {
      total: raw.total || 0,
      upgradeRequests: {
        total: raw.upgradeRequestsTotal || 0,
        byStatus: rowsToCountMap(raw.upgradeRequestsByStatus, [
          'pending_review',
          'approved',
          'rejected',
        ]),
      },
      byCompany: raw.byCompany || [],
      avgYearsOfExperience: round2(averages.avgYearsOfExperience),
      avgRating: round2(averages.avgRating),
    };
  }

  async getNotificationStats() {
    const raw = await this.statisticsRepository.getNotificationStats();
    const byReadStatus = rowsToCountMap(raw.byReadStatus, ['read', 'unread']);
    const total = raw.total || 0;

    return {
      total,
      byReadStatus,
      readRate: percent(byReadStatus.read, total),
    };
  }

  async getOverview() {
    const [users, companies, marketplace, social, engineers, notifications] =
      await Promise.all([
        this.getUserStats(),
        this.getCompanyStats(),
        this.getMarketplaceStats(),
        this.getSocialStats(),
        this.getEngineerStats(),
        this.getNotificationStats(),
      ]);

    return { users, companies, marketplace, social, engineers, notifications };
  }
}

module.exports = StatisticsService;
