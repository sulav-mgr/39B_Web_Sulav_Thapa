const USER_ROLES = Object.freeze({
  STUDENT: 'Student',
  ADMIN: 'Admin',
});

const MATERIAL_STATUSES = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
});

const ALLOWED_STATUSES = Object.freeze(Object.values(MATERIAL_STATUSES));
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

module.exports = {
  USER_ROLES,
  MATERIAL_STATUSES,
  ALLOWED_STATUSES,
  MAX_PDF_SIZE,
  MAX_IMAGE_SIZE,
};
