const Reservation = require('../models/reservation.model');
const { ACTIVE_BOOKING_STATUSES } = require('../shared/utils/enrichProductBooking');

function activeBookingFilter(productId) {
  return {
    productId,
    status: { $in: ACTIVE_BOOKING_STATUSES },
    expiresAt: { $gt: new Date() },
  };
}

class ReservationRepository {
  create(data) {
    return Reservation.create(data);
  }

  findById(id) {
    return Reservation.findById(id).lean();
  }

  findByIdDoc(id) {
    return Reservation.findById(id);
  }

  updateById(id, data) {
    return Reservation.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  paginate(filter, options) {
    return Reservation.paginate(filter, options);
  }

  findActiveByProductId(productId) {
    return Reservation.findOne(activeBookingFilter(productId))
      .sort({ expiresAt: -1 })
      .lean();
  }

  findActiveByProductIds(productIds) {
    if (!productIds?.length) {
      return [];
    }
    return Reservation.find({
      productId: { $in: productIds },
      status: { $in: ACTIVE_BOOKING_STATUSES },
      expiresAt: { $gt: new Date() },
    })
      .sort({ expiresAt: -1 })
      .lean();
  }
}

module.exports = ReservationRepository;
