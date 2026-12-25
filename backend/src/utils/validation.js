const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value.trim());
}

function validateRegistration(input = {}) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const errors = [];

  if (name.length < 2 || name.length > 100) errors.push('Name must be between 2 and 100 characters.');
  if (!isValidEmail(email)) errors.push('A valid email address is required.');
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) errors.push('Password must be at least 8 characters and no more than 72 UTF-8 bytes.');

  return { valid: errors.length === 0, errors, values: { name, email, password } };
}

function validateLogin(input = {}) {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const errors = [];
  if (!isValidEmail(email)) errors.push('A valid email address is required.');
  if (!password || Buffer.byteLength(password, 'utf8') > 72) errors.push('Password is required and must not exceed 72 UTF-8 bytes.');
  return { valid: errors.length === 0, errors, values: { email, password } };
}

function positiveInteger(value) {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0 ? value : null;
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function validateSubjectName(value) {
  return typeof value === 'string' && value.trim().length >= 2 && value.trim().length <= 120;
}

function validateMaterialFields(input = {}, { partial = false } = {}) {
  const values = {};
  const errors = [];

  if (!partial || input.title !== undefined) {
    values.title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!values.title || values.title.length > 180) errors.push('Title is required and must be at most 180 characters.');
  }

  if (!partial || input.description !== undefined) {
    values.description = typeof input.description === 'string' ? input.description.trim() : '';
    if (values.description.length > 5000) errors.push('Description must be at most 5000 characters.');
  }

  if (!partial || input.subjectId !== undefined) {
    values.subjectId = positiveInteger(input.subjectId);
    if (!values.subjectId) errors.push('A valid subjectId is required.');
  }

  if (!partial || input.semester !== undefined) {
    values.semester = positiveInteger(input.semester);
    if (!values.semester || values.semester > 32767) errors.push('Semester must be a positive integer within the database SMALLINT range.');
  }

  if (!partial || input.materialType !== undefined) {
    values.materialType = typeof input.materialType === 'string' ? input.materialType.trim() : '';
    if (!values.materialType || values.materialType.length > 80) errors.push('Material type is required and must be at most 80 characters.');
  }

  return { valid: errors.length === 0, errors, values };
}

function validateMaterialFilters(query = {}) {
  const filters = {};
  const errors = [];
  if (query.subjectId !== undefined) {
    filters.subjectId = positiveInteger(query.subjectId);
    if (!filters.subjectId) errors.push('subjectId must be a positive integer.');
  }
  if (query.semester !== undefined) {
    filters.semester = positiveInteger(query.semester);
    if (!filters.semester || filters.semester > 32767) errors.push('semester must be a positive integer within the database SMALLINT range.');
  }
  if (query.materialType !== undefined) {
    filters.materialType = String(query.materialType).trim();
    if (!filters.materialType || filters.materialType.length > 80) errors.push('materialType must be between 1 and 80 characters.');
  }
  filters.keyword = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  filters.page = Math.max(1, positiveInteger(query.page) || 1);
  filters.limit = Math.min(50, Math.max(1, positiveInteger(query.limit) || 20));
  if (query.status !== undefined) filters.status = String(query.status).trim();
  return { valid: errors.length === 0, errors, filters };
}

module.exports = {
  isValidEmail,
  validateRegistration,
  validateLogin,
  positiveInteger,
  validateSubjectName,
  validateMaterialFields,
  validateMaterialFilters,
};
