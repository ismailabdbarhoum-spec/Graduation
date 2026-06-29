const express = require('express');
const { validate } = require('../middleware/validateRequest');
const {
  createCompanySchema,
  updateCompanySchema,
  companyIdParamSchema,
  listQuerySchema,
} = require('../models/validations/company.validation');
const { requestEngineerUpgradeSchema } = require('../models/validations/engineerUpgrade.validation');
const upload = require('../middleware/upload.middleware');
const { authMiddleware, companyService, engineerUpgradeService } = require('../container');
const createEngineerUpgradeController = require('../controllers/engineerUpgrade.controller');
const { restrictTo } = require('../middleware/roles.middleware');
const createCompanyController = require('../controllers/company.controller');

const router = express.Router();
const companyController = createCompanyController(companyService);
const engineerUpgradeController = createEngineerUpgradeController(engineerUpgradeService);

router.get('/me', authMiddleware, companyController.getMine);

router.post(
  '/me/engineer-upgrade-requests',
  authMiddleware,
  restrictTo('company'),
  validate(requestEngineerUpgradeSchema),
  engineerUpgradeController.request
);

router.post(
  '/me/logo',
  authMiddleware,
  restrictTo('company', 'admin'),
  upload.single('image'),
  companyController.uploadMyLogo
);
router.post(
  '/',
  authMiddleware,
  restrictTo('company', 'admin'),
  validate(createCompanySchema),
  companyController.create
);
router.get('/', validate(listQuerySchema, 'query'), companyController.list);
router.patch(
  '/:companyId',
  authMiddleware,
  validate(companyIdParamSchema, 'params'),
  validate(updateCompanySchema),
  companyController.update
);

router.get('/:companyId/engineers', validate(companyIdParamSchema, 'params'), companyController.getEngineers);
router.get('/:companyId/products', validate(companyIdParamSchema, 'params'), companyController.getProducts);

router.post(
  '/:companyId/logo',
  authMiddleware,
  validate(companyIdParamSchema, 'params'),
  upload.single('image'),
  companyController.uploadLogo
);

module.exports = router;
