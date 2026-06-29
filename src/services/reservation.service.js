const mongoose = require('mongoose');
const AppError = require('../utils/appError');
const assertValidObjectId = require('../utils/assertValidObjectId');
const resolveSellerUserId = require('../utils/resolveSellerUserId');
const notificationTypes = require('../utils/notificationTypes');
const { findActiveBooking } = require('../shared/utils/enrichProductBooking');
const Product = require('../models/product.model');

class ReservationService {
  constructor({
    reservationRepository,
    productRepository,
    companyRepository,
    notificationPushService,
  }) {
    this.reservationRepository = reservationRepository;
    this.productRepository = productRepository;
    this.companyRepository = companyRepository;
    this.notificationPushService = notificationPushService;
  }

  async _assertSeller(product, actorId) {
    if (product.ownerModel === 'User') {
      if (product.ownerId.toString() !== actorId) {
        throw new AppError('Only the product seller can perform this action', 403);
      }
      return;
    }
    const company = await this.companyRepository.findById(product.ownerId);
    if (!company || company.userId.toString() !== actorId) {
      throw new AppError('Only the product seller can perform this action', 403);
    }
  }

  async createReservation(userId, payload) {
    assertValidObjectId(userId);
    assertValidObjectId(payload.productId);

    const product = await this.productRepository.findById(payload.productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    if (product.status !== 'active') {
      throw new AppError('Product is not available for reservation', 400);
    }

    const activeBooking = await findActiveBooking(
      this.reservationRepository,
      payload.productId
    );
    if (activeBooking) {
      throw new AppError('Product is booked during the current reservation period', 409, {
        data: {
          isBooked: true,
          bookingExpiresAt: activeBooking.expiresAt,
        },
      });
    }

    const sellerId = await resolveSellerUserId(product, this.companyRepository);
    if (sellerId === userId) {
      throw new AppError('You cannot reserve your own product', 400);
    }

    const expiresAt = payload.expiresAt
      ? new Date(payload.expiresAt)
      : new Date(Date.now() + 48 * 60 * 60 * 1000);

    const reservation = await this.reservationRepository.create({
      productId: payload.productId,
      userId,
      status: 'pending',
      finalDecision: 'none',
      reservedAt: new Date(),
      expiresAt,
    });

    const plain = reservation.toObject ? reservation.toObject() : reservation;

    if (sellerId) {
      await this.notificationPushService.sendNotification(sellerId, {
        type: notificationTypes.NEW_RESERVATION,
        title: 'New reservation request',
        body: 'Someone reserved one of your products',
        relatedId: plain._id,
        relatedModel: 'Reservation',
      });
    }

    return plain;
  }

  async updateReservationStatus(sellerUserId, reservationId, payload) {
    assertValidObjectId(sellerUserId);
    assertValidObjectId(reservationId);

    const reservation = await this.reservationRepository.findById(reservationId);
    if (!reservation) {
      throw new AppError('Reservation not found', 404);
    }

    const product = await this.productRepository.findById(reservation.productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    await this._assertSeller(product, sellerUserId);

    const updated = await this.reservationRepository.updateById(reservationId, {
      status: payload.status,
      finalDecision: payload.finalDecision ?? reservation.finalDecision,
    });

    const buyerId = reservation.userId.toString();
    await this.notificationPushService.sendNotification(buyerId, {
      type: notificationTypes.RESERVATION_STATUS,
      title: 'Reservation update',
      body: `Your reservation is now: ${payload.status}`,
      relatedId: reservation._id,
      relatedModel: 'Reservation',
    });

    return updated;
  }

  async listMine(userId, query) {
    assertValidObjectId(userId);
    const { page = 1, limit = 10 } = query;
    return this.reservationRepository.paginate(
      { userId },
      {
        page: Number(page),
        limit: Math.min(Number(limit) || 10, 50),
        sort: { createdAt: -1 },
        lean: true,
      }
    );
  }

  async cancelReservation(userId, reservationId) {
    assertValidObjectId(userId);
    assertValidObjectId(reservationId);

    const reservation = await this.reservationRepository.findById(reservationId);
    if (!reservation) {
      throw new AppError('Reservation not found', 404);
    }

    if (reservation.userId.toString() !== userId) {
      throw new AppError('Only the user who made this reservation can cancel it', 403);
    }

    if (!['pending', 'accepted'].includes(reservation.status)) {
      throw new AppError('This reservation can no longer be cancelled', 400);
    }

    const updated = await this.reservationRepository.updateById(reservationId, {
      status: 'cancelled',
      finalDecision: 'cancelled_by_buyer',
    });

    const product = await this.productRepository.findById(reservation.productId);
    if (product) {
      const sellerId = await resolveSellerUserId(product, this.companyRepository);
      if (sellerId) {
        await this.notificationPushService.sendNotification(sellerId, {
          type: notificationTypes.RESERVATION_STATUS,
          title: 'Reservation cancelled',
          body: 'A buyer cancelled their reservation',
          relatedId: reservation._id,
          relatedModel: 'Reservation',
        });
      }
    }

    return updated;
  }

  async listForSeller(sellerUserId, query) {
    assertValidObjectId(sellerUserId);
    const { page = 1, limit = 10 } = query;

    const uid = new mongoose.Types.ObjectId(sellerUserId);
    const orFilter = [{ ownerModel: 'User', ownerId: uid }];
    const company = await this.companyRepository.findByUserId(sellerUserId);
    if (company) {
      orFilter.push({ ownerModel: 'Company', ownerId: company._id });
    }

    const productIds = await Product.distinct('_id', { $or: orFilter });
    if (!productIds.length) {
      return { docs: [], totalDocs: 0, limit: Number(limit), page: Number(page), totalPages: 0 };
    }

    return this.reservationRepository.paginate(
      { productId: { $in: productIds } },
      {
        page: Number(page),
        limit: Math.min(Number(limit) || 10, 50),
        sort: { createdAt: -1 },
        lean: true,
      }
    );
  }
}

module.exports = ReservationService;
