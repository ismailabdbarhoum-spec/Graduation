const multer = require('multer');
const { BadRequestError } = require('../errors');

const DOC_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']);
const LOGO_TYPES = new Set(['image/jpeg', 'image/png', 'image/jpg', 'image/webp']);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'document') {
    if (!DOC_TYPES.has(file.mimetype)) {
      cb(new BadRequestError('Verification document must be PDF or JPEG/PNG'), false);
      return;
    }
  } else if (file.fieldname === 'logo') {
    if (!LOGO_TYPES.has(file.mimetype)) {
      cb(new BadRequestError('Company logo must be JPEG, PNG, or WebP'), false);
      return;
    }
  } else {
    cb(new BadRequestError(`Unexpected multipart field: ${file.fieldname}`), false);
    return;
  }
  cb(null, true);
};

/** Multipart: `document` (verification) + `logo` (company profile image). */
const companyRegistrationUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
}).fields([
  { name: 'document', maxCount: 1 },
  { name: 'logo', maxCount: 1 },
]);

module.exports = companyRegistrationUpload;
