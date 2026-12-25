const multer = require('multer');
const HttpError = require('../utils/http-error');
const { removeUploadedFiles } = require('../utils/file-storage');

function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

async function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (req.file) {
    try { await removeUploadedFiles({ profilePicture: [req.file] }); } catch (cleanupError) {
      console.error('Could not remove temporary profile picture:', cleanupError.message);
    }
  }

  if (req.files) {
    try { await removeUploadedFiles(req.files); } catch (cleanupError) {
      console.error('Could not remove temporary upload:', cleanupError.message);
    }
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';

  if (error instanceof multer.MulterError) {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = error.code === 'LIMIT_FILE_SIZE'
      ? 'The uploaded file exceeds the allowed file size limit (10 MB for PDFs and 5 MB for images).'
      : 'The uploaded files do not match the accepted upload fields or limits.';
  } else if (error.code === '23505') {
    statusCode = 409;
    message = 'A record with this value already exists.';
  } else if (error.code === '23503') {
    statusCode = 409;
    message = 'This record is linked to another record and cannot be removed or changed.';
  } else if (error.code === '23514') {
    statusCode = 400;
    message = 'The supplied data violates a database constraint.';
  }

  if (statusCode >= 500) console.error(error);
  const response = { success: false, message };
  if (error.details && statusCode < 500) response.errors = error.details;
  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) response.debug = error.message;
  res.status(statusCode).json(response);
}

module.exports = { notFound, errorHandler };
