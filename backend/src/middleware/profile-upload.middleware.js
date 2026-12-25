const multer = require('multer');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { STORAGE_DIRECTORY } = require('../utils/file-storage');
const { MAX_IMAGE_SIZE } = require('../config/constants');
const HttpError = require('../utils/http-error');

const storage = multer.diskStorage({
  destination: STORAGE_DIRECTORY,
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `profile-${randomUUID()}${extension}`);
  },
});

function profileImageFilter(req, file, callback) {
  const extension = path.extname(file.originalname).toLowerCase();
  const validJpeg = ['.jpg', '.jpeg'].includes(extension) && file.mimetype === 'image/jpeg';
  const validPng = extension === '.png' && file.mimetype === 'image/png';
  if (validJpeg || validPng) return callback(null, true);
  return callback(new HttpError(400, 'Profile pictures must be JPG, JPEG or PNG images.'));
}

module.exports = multer({
  storage,
  fileFilter: profileImageFilter,
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1, fields: 8, fieldSize: 6000 },
});
