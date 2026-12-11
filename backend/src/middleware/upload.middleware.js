const multer = require('multer');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { STORAGE_DIRECTORY } = require('../utils/file-storage');
const { MAX_PDF_SIZE } = require('../config/constants');
const HttpError = require('../utils/http-error');

const storage = multer.diskStorage({
  destination: STORAGE_DIRECTORY,
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

function fileFilter(req, file, callback) {
  const extension = path.extname(file.originalname).toLowerCase();
  if (file.fieldname === 'file') {
    if (extension === '.pdf' && file.mimetype === 'application/pdf') return callback(null, true);
    return callback(new HttpError(400, 'The file field accepts PDF documents only.'));
  }
  if (file.fieldname === 'image') {
    const validImage = (
      (['.jpg', '.jpeg'].includes(extension) && file.mimetype === 'image/jpeg')
      || (extension === '.png' && file.mimetype === 'image/png')
    );
    if (validImage) return callback(null, true);
    return callback(new HttpError(400, 'The image field accepts JPG, JPEG or PNG images only.'));
  }
  return callback(new HttpError(400, 'Use the file or image upload field.'));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_PDF_SIZE, files: 2, fields: 12, fieldSize: 6000 },
});

module.exports = upload;
