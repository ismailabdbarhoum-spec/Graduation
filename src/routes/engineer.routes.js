const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  createEngineerSchema,
  updateEngineerSchema,
} = require('../models/validations/engineer.validation');
const { authMiddleware, engineerService } = require('../container');
const { restrictTo } = require('../middleware/roles.middleware');
const certificateUpload = require('../middleware/companyDocumentUpload.middleware');
const normalizeProfilePayload = require('../middleware/normalizeProfilePayload.middleware');
const createEngineerController = require('../controllers/engineer.controller');

const router = express.Router();
const engineerController = createEngineerController(engineerService);

router.post(
  '/',
  authMiddleware,
  restrictTo('company', 'admin'),
  certificateUpload.single('certificate'),
  validate(createEngineerSchema),
  engineerController.create
);
router.get('/me', authMiddleware, engineerController.getMine);

router.patch(
  '/me',
  authMiddleware,
  certificateUpload.single('certificate'),
  normalizeProfilePayload,
  validate(updateEngineerSchema),
  engineerController.update
);
router.get('/', engineerController.list);

module.exports = router;
