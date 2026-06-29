const multer = require('multer');
const { BadRequestError } = require('../errors');

const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED.has(file.mimetype)) {
    cb(new BadRequestError('Only PDF or JPEG/PNG verification documents are allowed'), false);
    return;
  }
  cb(null, true);
};

const companyDocumentUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = companyDocumentUpload;
