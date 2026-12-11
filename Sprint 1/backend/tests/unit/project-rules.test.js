const test = require('node:test');
const assert = require('node:assert/strict');
const { USER_ROLES, MATERIAL_STATUSES, MAX_PDF_SIZE, MAX_IMAGE_SIZE } = require('../../src/config/constants');
const { validateMaterialFields } = require('../../src/utils/validation');

test('role and moderation status values match the project proposal and Sprint 1 rules', () => {
  assert.deepEqual(USER_ROLES, { STUDENT: 'Student', ADMIN: 'Admin' });
  assert.deepEqual(MATERIAL_STATUSES, { PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected' });
});

test('file limits match proposal restrictions', () => {
  assert.equal(MAX_PDF_SIZE, 10 * 1024 * 1024);
  assert.equal(MAX_IMAGE_SIZE, 5 * 1024 * 1024);
});

test('semester remains a positive integer instead of an invented fixed semester list', () => {
  const validation = validateMaterialFields({
    title: 'Semester 21 Notes', description: '', subjectId: '1', semester: '21', materialType: 'Notes',
  });
  assert.equal(validation.valid, true);
});
