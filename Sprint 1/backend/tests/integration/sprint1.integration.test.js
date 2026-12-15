require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

// This suite writes and deletes test data. It runs only when TEST_DATABASE_URL is set.
test('Sprint 1 API integration: authentication, roles, subjects, materials and moderation', {
  skip: !process.env.TEST_DATABASE_URL,
}, async (t) => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'integration-test-secret-that-is-at-least-32-characters';
  process.env.NODE_ENV = 'test';

  const bcrypt = require('bcryptjs');
  const pool = require('../../src/config/database');
  const { createApp } = require('../../src/app');
  const { runMigrations } = require('../../src/db/migrate');
  const { ensureStorageDirectory } = require('../../src/utils/file-storage');

  await runMigrations(pool);
  await ensureStorageDirectory();

  const suffix = randomUUID().slice(0, 8);
  const studentEmail = `student-${suffix}@example.test`;
  const adminEmail = `admin-${suffix}@example.test`;
  const studentPassword = 'StudentPassword123!';
  const adminPassword = 'AdminPassword123!';
  const server = createApp({ db: pool }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  let subjectId;
  let firstMaterialId;
  let secondMaterialId;

  function cookieFrom(response) {
    const cookies = response.headers.getSetCookie?.() || [response.headers.get('set-cookie')];
    assert.ok(cookies[0], 'authentication response should set an httpOnly session cookie');
    return cookies[0].split(';')[0];
  }

  async function request(url, { method = 'GET', body, cookie, headers = {} } = {}) {
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      body,
      headers: { ...(cookie ? { Cookie: cookie } : {}), ...headers },
    });
    const data = await response.json().catch(() => ({}));
    return { response, data };
  }

  async function uploadMaterial(cookie, title, fileName, bytes, mimeType, extra = {}) {
    const form = new FormData();
    form.append('title', title);
    form.append('description', 'Integration test academic material');
    form.append('subjectId', String(subjectId));
    form.append('semester', '2');
    form.append('materialType', 'Past Questions');
    form.append(extra.fieldName || 'file', new Blob([bytes], { type: mimeType }), fileName);
    return request('/api/materials', { method: 'POST', body: form, cookie });
  }

  try {
    const health = await request('/api/health');
    assert.equal(health.response.status, 200);
    assert.equal(health.data.success, true);

    const registration = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Integration Student', email: studentEmail, password: studentPassword }),
    });
    assert.equal(registration.response.status, 201);
    assert.equal(registration.data.data.user.role, 'Student');
    const studentCookie = cookieFrom(registration.response);

    const storedStudent = await pool.query('SELECT password_hash, role FROM users WHERE email=$1', [studentEmail]);
    assert.notEqual(storedStudent.rows[0].password_hash, studentPassword);
    assert.equal(await bcrypt.compare(studentPassword, storedStudent.rows[0].password_hash), true);
    assert.equal(storedStudent.rows[0].role, 'Student');

    const login = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: studentEmail, password: studentPassword }),
    });
    assert.equal(login.response.status, 200);
    const loggedInCookie = cookieFrom(login.response);

    const invalidLogin = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: studentEmail, password: 'incorrect-password' }),
    });
    assert.equal(invalidLogin.response.status, 401);

    const unauthenticatedAdmin = await request('/api/admin/materials');
    assert.equal(unauthenticatedAdmin.response.status, 401);
    const studentAdminAccess = await request('/api/admin/materials', { cookie: loggedInCookie });
    assert.equal(studentAdminAccess.response.status, 403);
    const studentSubjectWrite = await request('/api/subjects', {
      method: 'POST', cookie: loggedInCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectName: 'Unauthorized Subject' }),
    });
    assert.equal(studentSubjectWrite.response.status, 403);

    const adminHash = await bcrypt.hash(adminPassword, 12);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ('Integration Admin', $1, $2, 'Admin')",
      [adminEmail, adminHash],
    );
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    assert.equal(adminLogin.response.status, 200);
    assert.equal(adminLogin.data.data.user.role, 'Admin');
    const adminCookie = cookieFrom(adminLogin.response);

    const adminOwnUploads = await request('/api/materials/mine', { cookie: adminCookie });
    assert.equal(adminOwnUploads.response.status, 403);
    const adminMaterialCreate = await request('/api/materials', { method: 'POST', cookie: adminCookie, body: new FormData() });
    assert.equal(adminMaterialCreate.response.status, 403);

    const subjectCreate = await request('/api/subjects', {
      method: 'POST', cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectName: `Computer Networks ${suffix}` }),
    });
    assert.equal(subjectCreate.response.status, 201);
    subjectId = subjectCreate.data.data.subject.id;
    const subjectUpdate = await request(`/api/subjects/${subjectId}`, {
      method: 'PUT', cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectName: `Computer Networks Updated ${suffix}` }),
    });
    assert.equal(subjectUpdate.response.status, 200);
    const subjectList = await request('/api/subjects');
    assert.ok(subjectList.data.data.subjects.some((subject) => String(subject.id) === String(subjectId)));

    const pdfBytes = Buffer.from('%PDF-1.7\nStudySwap integration test PDF');
    const firstUpload = await uploadMaterial(loggedInCookie, 'Computer Networks Past Paper', 'networks.pdf', pdfBytes, 'application/pdf');
    assert.equal(firstUpload.response.status, 201, JSON.stringify(firstUpload.data));
    assert.equal(firstUpload.data.data.material.status, 'Pending');
    firstMaterialId = firstUpload.data.data.material.id;

    const pendingPublic = await request('/api/materials?q=Computer%20Networks');
    assert.equal(pendingPublic.response.status, 200);
    assert.equal(pendingPublic.data.data.materials.length, 0);
    const ownMaterials = await request('/api/materials/mine', { cookie: loggedInCookie });
    assert.equal(ownMaterials.response.status, 200);
    assert.ok(ownMaterials.data.data.materials.some((item) => String(item.id) === String(firstMaterialId) && item.status === 'Pending'));

    const ownPendingFile = await request(firstUpload.data.data.material.file_url, { cookie: loggedInCookie });
    assert.equal(ownPendingFile.response.status, 200);
    const hiddenPendingFile = await request(firstUpload.data.data.material.file_url);
    assert.equal(hiddenPendingFile.response.status, 404);

    const adminPending = await request('/api/admin/materials?status=Pending', { cookie: adminCookie });
    assert.ok(adminPending.data.data.materials.some((item) => String(item.id) === String(firstMaterialId)));
    const approve = await request(`/api/admin/materials/${firstMaterialId}/status`, {
      method: 'PATCH', cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Approved' }),
    });
    assert.equal(approve.response.status, 200);
    assert.equal(approve.data.data.material.status, 'Approved');

    const publicSearch = await request(`/api/materials?q=Computer%20Networks&subjectId=${subjectId}&semester=2&materialType=Past%20Questions`);
    assert.ok(publicSearch.data.data.materials.some((item) => String(item.id) === String(firstMaterialId)));
    const invalidFilter = await request('/api/materials?subjectId=not-a-number');
    assert.equal(invalidFilter.response.status, 400);
    const publicDetail = await request(`/api/materials/${firstMaterialId}`);
    assert.equal(publicDetail.response.status, 200);
    assert.equal(String(publicDetail.data.data.material.subject_id), String(subjectId));
    const publicFile = await request(firstUpload.data.data.material.file_url);
    assert.equal(publicFile.response.status, 200);

    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZkAAAAASUVORK5CYII=',
      'base64',
    );
    const secondUpload = await uploadMaterial(
      loggedInCookie, 'Network Diagram', 'diagram.png', pngBytes, 'image/png', { fieldName: 'image' },
    );
    assert.equal(secondUpload.response.status, 201, JSON.stringify(secondUpload.data));
    secondMaterialId = secondUpload.data.data.material.id;
    assert.equal(secondUpload.data.data.material.status, 'Pending');

    const invalidUpload = await uploadMaterial(
      loggedInCookie, 'Invalid file', 'notes.pdf', Buffer.from('not actually a PDF'), 'application/pdf',
    );
    assert.equal(invalidUpload.response.status, 400);

    const oversizedImageBytes = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc((5 * 1024 * 1024) + 1),
    ]);
    const oversizedImage = await uploadMaterial(
      loggedInCookie, 'Oversized image', 'large.png', oversizedImageBytes, 'image/png', { fieldName: 'image' },
    );
    assert.equal(oversizedImage.response.status, 413);

    const reject = await request(`/api/admin/materials/${secondMaterialId}/status`, {
      method: 'PATCH', cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Rejected', rejectionReason: 'The scan is not readable.' }),
    });
    assert.equal(reject.response.status, 200);
    assert.equal(reject.data.data.material.status, 'Rejected');
    assert.equal(reject.data.data.material.rejection_reason, 'The scan is not readable.');

    const rejectedPublic = await request(`/api/materials/${secondMaterialId}`);
    assert.equal(rejectedPublic.response.status, 404);
    const rejectedOwner = await request(`/api/materials/${secondMaterialId}`, { cookie: loggedInCookie });
    assert.equal(rejectedOwner.response.status, 200);
    assert.equal(rejectedOwner.data.data.material.status, 'Rejected');
    const rejectedImageFile = await request(secondUpload.data.data.material.image_url);
    assert.equal(rejectedImageFile.response.status, 404);

    const update = await request(`/api/materials/${firstMaterialId}`, {
      method: 'PUT', cookie: loggedInCookie,
      body: (() => { const form = new FormData(); form.append('title', 'Updated Networks Notes'); return form; })(),
    });
    assert.equal(update.response.status, 200, JSON.stringify(update.data));
    assert.equal(update.data.data.material.title, 'Updated Networks Notes');
    assert.equal(update.data.data.material.status, 'Pending');
    const noLongerPublic = await request('/api/materials?q=Updated%20Networks');
    assert.equal(noLongerPublic.data.data.materials.length, 0);

    const secondStudentEmail = `other-${suffix}@example.test`;
    const secondStudent = await request('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Other Student', email: secondStudentEmail, password: studentPassword }),
    });
    assert.equal(secondStudent.response.status, 201);
    const otherCookie = cookieFrom(secondStudent.response);
    const attemptedUpdateForm = new FormData();
    attemptedUpdateForm.append('title', 'Someone else material');
    const forbiddenUpdate = await request(`/api/materials/${firstMaterialId}`, { method: 'PUT', cookie: otherCookie, body: attemptedUpdateForm });
    assert.equal(forbiddenUpdate.response.status, 404);
    const forbiddenDelete = await request(`/api/materials/${firstMaterialId}`, { method: 'DELETE', cookie: otherCookie });
    assert.equal(forbiddenDelete.response.status, 404);

    const noAuthUpload = await request('/api/materials', { method: 'POST' });
    assert.equal(noAuthUpload.response.status, 401);

    const invalidRegistration = await request('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'X', email: 'invalid', password: 'short' }),
    });
    assert.equal(invalidRegistration.response.status, 400);

    const duplicateSubject = await request('/api/subjects', {
      method: 'POST', cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectName: `Computer Networks Updated ${suffix}` }),
    });
    assert.equal(duplicateSubject.response.status, 409);

    const subjectInUseDelete = await request(`/api/subjects/${subjectId}`, { method: 'DELETE', cookie: adminCookie });
    assert.equal(subjectInUseDelete.response.status, 409);

    const ownDelete = await request(`/api/materials/${firstMaterialId}`, { method: 'DELETE', cookie: loggedInCookie });
    assert.equal(ownDelete.response.status, 200);
    const removedPdf = await request(firstUpload.data.data.material.file_url);
    assert.equal(removedPdf.response.status, 404);
    const adminDelete = await request(`/api/admin/materials/${secondMaterialId}`, { method: 'DELETE', cookie: adminCookie });
    assert.equal(adminDelete.response.status, 200);
    const removedImage = await request(secondUpload.data.data.material.image_url);
    assert.equal(removedImage.response.status, 404);

    const subjectDelete = await request(`/api/subjects/${subjectId}`, { method: 'DELETE', cookie: adminCookie });
    assert.equal(subjectDelete.response.status, 200);

    await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[studentEmail, adminEmail, secondStudentEmail]]);
    await t.test('test accounts were created with separated Student and Admin roles', () => assert.ok(true));
  } finally {
    try {
      if (subjectId) await pool.query('DELETE FROM subjects WHERE id=$1', [subjectId]);
      await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[studentEmail, adminEmail, `other-${suffix}@example.test`]]);
    } catch (cleanupError) {
      console.error('Integration-test cleanup warning:', cleanupError.message);
    }
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
});
