const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  createReservationSchema,
  updateReservationSchema,
  reservationIdParamSchema,
  listReservationQuerySchema,
} = require('../models/validations/reservation.validation');
const { authMiddleware, reservationService } = require('../container');
const createReservationController = require('../controllers/reservation.controller');

const router = express.Router();
const reservationController = createReservationController(reservationService);

router.post(
  '/',
  authMiddleware,
  validate(createReservationSchema),
  reservationController.create
);
router.get(
  '/me',
  authMiddleware,
  validate(listReservationQuerySchema, 'query'),
  reservationController.listMine
);
router.get(
  '/seller',
  authMiddleware,
  validate(listReservationQuerySchema, 'query'),
  reservationController.listAsSeller
);
router.patch(
  '/:reservationId',
  authMiddleware,
  validate(reservationIdParamSchema, 'params'),
  validate(updateReservationSchema),
  reservationController.update
);

router.delete(
  '/:reservationId',
  authMiddleware,
  validate(reservationIdParamSchema, 'params'),
  reservationController.delete
);
module.exports = router;
