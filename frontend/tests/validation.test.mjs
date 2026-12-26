import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAuthForm, validateMaterialForm, validateProfilePicture } from '../assets/js/utils/validation.mjs';

function form(values = {}) {
  return { get: (name) => values[name] ?? null };
}

const validMaterial = {
  title: '  Database Systems Notes  ',
  description: '  Normalization and keys  ',
  subjectId: '2',
  semester: '3',
  materialType: '  Lecture notes  ',
  file: { name: 'notes.pdf', type: 'application/pdf', size: 1024 },
};

test('registration trims the name and normalizes the email address', () => {
  const result = validateAuthForm({
    mode: 'register',
    name: '  Sulav Thapa  ',
    email: '  SULAV@example.com  ',
    password: 'StudentPassword123!',
  });

  assert.equal(result.valid, true);
  assert.equal(result.values.name, 'Sulav Thapa');
  assert.equal(result.values.email, 'sulav@example.com');
});

test('registration rejects short names, invalid emails and short passwords', () => {
  const result = validateAuthForm({
    mode: 'register',
    name: 'S',
    email: 'not-an-email',
    password: 'short',
  });

  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.length, 3);
  assert.equal(result.field, 'name');
});

test('login requires a password but does not apply the registration minimum length', () => {
  const accepted = validateAuthForm({ mode: 'login', email: 'student@example.com', password: 'a' });
  const rejected = validateAuthForm({ mode: 'login', email: 'student@example.com', password: '' });

  assert.equal(accepted.valid, true);
  assert.equal(rejected.valid, false);
});

test('password length is checked using the backend UTF-8 byte limit', () => {
  const accepted = validateAuthForm({ mode: 'register', name: 'A Student', email: 'a@example.com', password: 'a'.repeat(72) });
  const rejected = validateAuthForm({ mode: 'register', name: 'A Student', email: 'a@example.com', password: 'é'.repeat(37) });

  assert.equal(accepted.valid, true);
  assert.equal(rejected.valid, false);
  assert.match(rejected.errors.join(' '), /72 UTF-8 bytes/);
});

test('a valid PDF material passes and text values are trimmed', () => {
  const result = validateMaterialForm(form(validMaterial));

  assert.equal(result.valid, true);
  assert.equal(result.values.title, 'Database Systems Notes');
  assert.equal(result.values.description, 'Normalization and keys');
  assert.equal(result.values.materialType, 'Lecture notes');
});

test('an image-only material passes when the image type and size are supported', () => {
  const result = validateMaterialForm(form({
    title: 'Diagram', description: '', subjectId: '1', semester: '1', materialType: 'Diagram',
    image: { name: 'diagram.png', type: 'image/png', size: 2048 },
  }));

  assert.equal(result.valid, true);
});

test('a new material must include at least one file', () => {
  const result = validateMaterialForm(form({
    title: 'No file', description: '', subjectId: '1', semester: '1', materialType: 'Notes',
  }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /at least one PDF or image/);
});

test('an edit may keep its existing files without selecting replacements', () => {
  const values = { title: 'Edited title', description: '', subjectId: '1', semester: '1', materialType: 'Notes' };

  assert.equal(validateMaterialForm(form(values)).valid, false);
  assert.equal(validateMaterialForm(form(values), { hasExistingFiles: true }).valid, true);
});

test('material validation rejects invalid semester and subject values', () => {
  const result = validateMaterialForm(form({ ...validMaterial, subjectId: '0', semester: '2.5' }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /valid subject/);
  assert.match(result.errors.join(' '), /positive whole number/);
});

test('material validation rejects subject IDs outside the safe integer range', () => {
  const result = validateMaterialForm(form({ ...validMaterial, subjectId: '9007199254740993' }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /valid subject/);
});

test('material validation enforces PDF and image file size limits', () => {
  const result = validateMaterialForm(form({
    ...validMaterial,
    file: { name: 'notes.pdf', type: 'application/pdf', size: 10 * 1024 * 1024 + 1 },
    image: { name: 'diagram.jpg', type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 },
  }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /PDF files must be 10 MB or smaller/);
  assert.match(result.errors.join(' '), /Image files must be 5 MB or smaller/);
});

test('material validation rejects file extensions and MIME types that do not match', () => {
  const result = validateMaterialForm(form({
    ...validMaterial,
    file: { name: 'notes.exe', type: 'application/octet-stream', size: 1024 },
  }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /Choose a PDF file/);
});

test('Student registration requires a JPG or PNG profile picture', () => {
  assert.equal(validateProfilePicture(null, { required: true }).valid, false);
  assert.equal(validateProfilePicture({ name: 'avatar.jpg', type: 'image/jpeg', size: 4096 }, { required: true }).valid, true);
  assert.equal(validateProfilePicture({ name: 'avatar.jpeg', type: 'image/jpeg', size: 4096 }, { required: true }).valid, true);
  assert.equal(validateProfilePicture({ name: 'AVATAR.JPG', type: 'image/jpeg', size: 4096 }, { required: true }).valid, true);
  assert.equal(validateProfilePicture({ name: 'avatar.png', type: 'image/png', size: 4096 }, { required: true }).valid, true);
});

test('administrator profile pictures are optional but selected images are validated', () => {
  assert.equal(validateProfilePicture(null).valid, true);
  assert.equal(validateProfilePicture({ name: 'script.svg', type: 'image/svg+xml', size: 1000 }).valid, false);
  assert.equal(validateProfilePicture({ name: 'large.png', type: 'image/png', size: 5 * 1024 * 1024 + 1 }).valid, false);
});
