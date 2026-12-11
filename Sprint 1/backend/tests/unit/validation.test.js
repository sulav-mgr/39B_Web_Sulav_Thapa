const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidEmail,
  validateRegistration,
  validateLogin,
  positiveInteger,
  validateSubjectName,
  validateMaterialFields,
  validateMaterialFilters,
} = require('../../src/utils/validation');

test('email validation accepts a normal address and rejects malformed values', () => {
  assert.equal(isValidEmail('student@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('student @example.com'), false);
});

test('registration normalizes email and validates name and password', () => {
  const result = validateRegistration({ name: '  Student One ', email: ' STUDENT@EXAMPLE.COM ', password: 'Password123' });
  assert.equal(result.valid, true);
  assert.equal(result.values.name, 'Student One');
  assert.equal(result.values.email, 'student@example.com');
  assert.equal(validateRegistration({ name: 'A', email: 'wrong', password: '123' }).valid, false);
});

test('login rejects missing or malformed credentials', () => {
  assert.equal(validateLogin({ email: 'a@b.com', password: 'password' }).valid, true);
  assert.equal(validateLogin({ email: '', password: '' }).valid, false);
});

test('positiveInteger rejects zero, negative, decimal and non-numeric input', () => {
  assert.equal(positiveInteger('12'), 12);
  assert.equal(positiveInteger(3), 3);
  for (const value of ['0', '-1', '1.5', 'abc', '', null]) assert.equal(positiveInteger(value), null);
});

test('subject and material field validation enforces proposal fields', () => {
  assert.equal(validateSubjectName('Database Systems'), true);
  assert.equal(validateSubjectName('A'), false);
  const valid = validateMaterialFields({
    title: 'Past Paper 2025', description: 'Semester paper', subjectId: '2', semester: '3', materialType: 'Past Questions',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.values.subjectId, 2);
  assert.equal(valid.values.semester, 3);
  assert.equal(validateMaterialFields({ title: '', subjectId: 0, semester: 0, materialType: '' }).valid, false);
});

test('partial material validation validates only fields supplied for an update', () => {
  const result = validateMaterialFields({ title: 'Updated Notes' }, { partial: true });
  assert.equal(result.valid, true);
  assert.deepEqual(result.values, { title: 'Updated Notes' });
  assert.equal(validateMaterialFields({ title: '' }, { partial: true }).valid, false);
});

test('material filters validate supported filter values and cap pagination', () => {
  const result = validateMaterialFilters({ q: 'database', subjectId: '4', semester: '2', materialType: 'Notes', page: '2', limit: '500' });
  assert.equal(result.valid, true);
  assert.equal(result.filters.keyword, 'database');
  assert.equal(result.filters.subjectId, 4);
  assert.equal(result.filters.limit, 50);
  assert.equal(validateMaterialFilters({ subjectId: 'bad' }).valid, false);
});
