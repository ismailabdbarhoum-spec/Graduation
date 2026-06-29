/** Reservation statuses that block a new booking while `expiresAt` is in the future. */
const ACTIVE_BOOKING_STATUSES = ['pending', 'accepted'];

/**
 * @param {import('../../repositories/reservation.repository')} reservationRepository
 * @param {string|import('mongoose').Types.ObjectId} productId
 */
async function findActiveBooking(reservationRepository, productId) {
  return reservationRepository.findActiveByProductId(productId);
}

/**
 * @param {import('../../repositories/reservation.repository')} reservationRepository
 * @param {Array<string|import('mongoose').Types.ObjectId>} productIds
 * @returns {Promise<Map<string, object>>}
 */
async function findActiveBookingsByProductIds(reservationRepository, productIds) {
  const rows = await reservationRepository.findActiveByProductIds(productIds);
  const map = new Map();
  for (const row of rows) {
    const key = row.productId.toString();
    if (!map.has(key)) {
      map.set(key, row);
    }
  }
  return map;
}

/**
 * @param {object} product
 * @param {object|null|undefined} activeReservation
 */
function attachBookingFields(product, activeReservation) {
  const isBooked = Boolean(activeReservation);
  return {
    ...product,
    isBooked,
    bookingExpiresAt:
      isBooked && activeReservation.expiresAt ? activeReservation.expiresAt : null,
  };
}

/**
 * @param {import('../../repositories/reservation.repository')} reservationRepository
 * @param {object} product
 */
async function enrichProductWithBooking(reservationRepository, product) {
  if (!product) {
    return product;
  }
  const active = await findActiveBooking(reservationRepository, product._id);
  return attachBookingFields(product, active);
}

/**
 * @param {import('../../repositories/reservation.repository')} reservationRepository
 * @param {object[]} products
 */
async function enrichProductsWithBooking(reservationRepository, products) {
  if (!products?.length) {
    return products ?? [];
  }
  const ids = products.map((p) => p._id);
  const activeByProductId = await findActiveBookingsByProductIds(reservationRepository, ids);
  return products.map((product) =>
    attachBookingFields(product, activeByProductId.get(product._id.toString()))
  );
}

/**
 * Paginated product list (`mongoose-paginate-v2` shape).
 * @param {import('../../repositories/reservation.repository')} reservationRepository
 * @param {object} paginated
 */
async function enrichPaginatedProductsWithBooking(reservationRepository, paginated) {
  if (!paginated?.docs?.length) {
    return paginated;
  }
  return {
    ...paginated,
    docs: await enrichProductsWithBooking(reservationRepository, paginated.docs),
  };
}

module.exports = {
  ACTIVE_BOOKING_STATUSES,
  attachBookingFields,
  findActiveBooking,
  enrichProductWithBooking,
  enrichProductsWithBooking,
  enrichPaginatedProductsWithBooking,
};
