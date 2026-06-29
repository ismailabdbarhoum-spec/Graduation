const asyncHandler = require('../middleware/asyncHandler');

module.exports = function createReservationController(reservationService) {
  return {
    create: asyncHandler(async (req, res) => {
      const data = await reservationService.createReservation(req.user.id, req.body);
      res.status(201).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const data = await reservationService.updateReservationStatus(
        req.user.id,
        req.params.reservationId,
        req.body
      );
      res.status(200).json({ success: true, data });
    }),

    listMine: asyncHandler(async (req, res) => {
      const data = await reservationService.listMine(req.user.id, req.query);
      res.status(200).json({ success: true, data });
    }),

    listAsSeller: asyncHandler(async (req, res) => {
      const data = await reservationService.listForSeller(req.user.id, req.query);
      res.status(200).json({ success: true, data });
    }),

    delete: asyncHandler(async (req, res) => {
      const data = await reservationService.cancelReservation(
        req.user.id,
        req.params.reservationId
      );
      res.status(200).json({ success: true, data });
    }),
  };
};
