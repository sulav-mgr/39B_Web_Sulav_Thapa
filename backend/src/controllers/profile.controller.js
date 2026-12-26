const fs = require('node:fs/promises');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const HttpError = require('../utils/http-error');
const { isValidEmail, validateRegistration, positiveInteger } = require('../utils/validation');
const { hasAllowedSignature } = require('../utils/file-signature');
const { removeStoredFile, getStoredFilePath } = require('../utils/file-storage');

function profilePictureUrl(file) {
  return file ? '/api/profile-images/' + file.filename : null;
}

async function validateProfilePicture(file, { required = false } = {}) {
  if (!file) {
    if (required) throw new HttpError(400, 'A profile picture is required. Choose a JPG or PNG image up to 5 MB.');
    return null;
  }
  const extension = path.extname(file.originalname).toLowerCase();
  const kind = extension === '.png' ? 'png' : 'jpeg';
  const handle = await fs.open(file.path, 'r');
  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await handle.read(header, 0, 8, 0);
    if (!hasAllowedSignature(header.subarray(0, bytesRead), kind)) {
      throw new HttpError(400, 'The profile picture content does not match a valid JPG or PNG image.');
    }
  } finally {
    await handle.close();
  }
  return profilePictureUrl(file);
}

async function cleanupProfileFile(file) {
  if (file?.filename) await removeStoredFile(file.filename).catch((error) => console.error('Could not remove profile picture:', error.message));
}

function profileValues(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const errors = [];
  if (name.length < 2 || name.length > 100) errors.push('Name must be between 2 and 100 characters.');
  if (!isValidEmail(email)) errors.push('A valid email address is required.');
  if (errors.length) throw new HttpError(400, 'Please correct the profile details.', errors);
  return { name, email };
}

async function updateOwnProfile(req, res) {
  try {
    const values = profileValues(req.body);
    const pictureUrl = await validateProfilePicture(req.file, {
      required: req.user.role === 'Student' && !req.user.profile_picture_url,
    });
    const result = await req.app.locals.db.query(
      'UPDATE users SET name=$1, email=$2, profile_picture_url=COALESCE($3, profile_picture_url) WHERE id=$4 RETURNING id, name, email, role, profile_picture_url, created_at',
      [values.name, values.email, pictureUrl, req.user.id],
    );
    if (pictureUrl && req.user.profile_picture_url) {
      await removeStoredFile(path.basename(req.user.profile_picture_url)).catch((error) => console.error('Could not remove replaced profile picture:', error.message));
    }
    res.json({ success: true, message: 'Profile updated successfully.', data: { user: result.rows[0] } });
  } catch (error) {
    await cleanupProfileFile(req.file);
    throw error;
  }
}

async function deleteOwnAccount(req, res) {
  if (req.user.role !== 'Student') throw new HttpError(403, 'Administrator accounts cannot be deleted from this endpoint.');
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) throw new HttpError(400, 'Enter your password to confirm account deletion.');
  const userResult = await req.app.locals.db.query('SELECT password_hash, profile_picture_url FROM users WHERE id=$1', [req.user.id]);
  if (!userResult.rowCount || !(await bcrypt.compare(password, userResult.rows[0].password_hash))) {
    throw new HttpError(401, 'The password is incorrect.');
  }
  const materials = await req.app.locals.db.query('SELECT file_url, image_url FROM materials WHERE uploader_id=$1', [req.user.id]);
  await req.app.locals.db.query('DELETE FROM users WHERE id=$1', [req.user.id]);
  const urls = [userResult.rows[0].profile_picture_url, ...materials.rows.flatMap((item) => [item.file_url, item.image_url])];
  await Promise.allSettled(urls.filter(Boolean).map((url) => removeStoredFile(path.basename(url))));
  res.json({ success: true, message: 'Your account and uploaded materials have been deleted.' });
}

async function listStudentAccounts(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const page = Math.max(1, positiveInteger(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, positiveInteger(req.query.limit) || 20));
  const values = [];
  let where = "WHERE role = 'Student'";
  if (query) {
    values.push('%' + query + '%');
    where += ' AND (name ILIKE $1 OR email ILIKE $1)';
  }
  const count = await req.app.locals.db.query('SELECT COUNT(*)::INTEGER AS total FROM users ' + where, values);
  const sql = 'SELECT id, name, email, role, profile_picture_url, created_at FROM users ' + where
    + ' ORDER BY created_at DESC LIMIT $' + (values.length + 1) + ' OFFSET $' + (values.length + 2);
  const rows = await req.app.locals.db.query(sql, [...values, limit, (page - 1) * limit]);
  res.json({ success: true, data: { users: rows.rows, pagination: { page, limit, total: count.rows[0].total, pages: Math.ceil(count.rows[0].total / limit) } } });
}

async function createStudentAccount(req, res) {
  try {
    const validation = validateRegistration(req.body);
    if (!validation.valid) throw new HttpError(400, 'Please correct the student details.', validation.errors);
    const pictureUrl = await validateProfilePicture(req.file, { required: true });
    const passwordHash = await bcrypt.hash(validation.values.password, 12);
    const result = await req.app.locals.db.query(
      "INSERT INTO users (name, email, password_hash, role, profile_picture_url) VALUES ($1,$2,$3,'Student',$4) RETURNING id, name, email, role, profile_picture_url, created_at",
      [validation.values.name, validation.values.email, passwordHash, pictureUrl],
    );
    res.status(201).json({ success: true, message: 'Student account created successfully.', data: { user: result.rows[0] } });
  } catch (error) {
    await cleanupProfileFile(req.file);
    throw error;
  }
}

async function updateStudentAccount(req, res) {
  try {
    const id = positiveInteger(req.params.id);
    if (!id) throw new HttpError(400, 'User id must be a positive integer.');
    const values = profileValues(req.body);
    const currentResult = await req.app.locals.db.query("SELECT profile_picture_url FROM users WHERE id=$1 AND role='Student'", [id]);
    if (!currentResult.rowCount) throw new HttpError(404, 'Student account not found.');
    const current = currentResult.rows[0];
    const pictureUrl = await validateProfilePicture(req.file, { required: !current.profile_picture_url });
    const result = await req.app.locals.db.query(
      "UPDATE users SET name=$1, email=$2, profile_picture_url=COALESCE($3, profile_picture_url) WHERE id=$4 AND role='Student' RETURNING id, name, email, role, profile_picture_url, created_at",
      [values.name, values.email, pictureUrl, id],
    );
    if (pictureUrl && current.profile_picture_url) {
      await removeStoredFile(path.basename(current.profile_picture_url)).catch((error) => console.error('Could not remove replaced student picture:', error.message));
    }
    res.json({ success: true, message: 'Student account updated successfully.', data: { user: result.rows[0] } });
  } catch (error) {
    await cleanupProfileFile(req.file);
    throw error;
  }
}

async function deleteStudentAccount(req, res) {
  const id = positiveInteger(req.params.id);
  if (!id) throw new HttpError(400, 'User id must be a positive integer.');
  const user = await req.app.locals.db.query("SELECT profile_picture_url FROM users WHERE id=$1 AND role='Student'", [id]);
  if (!user.rowCount) throw new HttpError(404, 'Student account not found.');
  const materials = await req.app.locals.db.query('SELECT file_url, image_url FROM materials WHERE uploader_id=$1', [id]);
  await req.app.locals.db.query("DELETE FROM users WHERE id=$1 AND role='Student'", [id]);
  const urls = [user.rows[0].profile_picture_url, ...materials.rows.flatMap((item) => [item.file_url, item.image_url])];
  await Promise.allSettled(urls.filter(Boolean).map((url) => removeStoredFile(path.basename(url))));
  res.json({ success: true, message: 'Student account and uploaded materials deleted.' });
}

async function serveProfileImage(req, res) {
  const filename = path.basename(req.params.filename || '');
  if (!filename || filename !== req.params.filename || !/^profile-[a-f0-9-]+\.(jpg|jpeg|png)$/i.test(filename)) {
    throw new HttpError(404, 'Profile picture not found.');
  }
  const url = '/api/profile-images/' + filename;
  const record = await req.app.locals.db.query('SELECT id FROM users WHERE profile_picture_url=$1', [url]);
  if (!record.rowCount) throw new HttpError(404, 'Profile picture not found.');
  const filePath = getStoredFilePath(filename);
  if (!filePath) throw new HttpError(404, 'Profile picture not found.');
  res.set('Cache-Control', 'public, max-age=86400');
  // The frontend runs on localhost:5500 while the API serves images on localhost:5000.
  // Explicitly allow the browser to embed these DB-referenced profile images cross-origin.
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('X-Content-Type-Options', 'nosniff');
  res.type(path.extname(filename).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg');
  res.sendFile(filePath, (error) => {
    if (error && !res.headersSent) res.status(404).json({ success: false, message: 'Profile picture not found.' });
  });
}

module.exports = {
  validateProfilePicture, cleanupProfileFile, updateOwnProfile, deleteOwnAccount,
  listStudentAccounts, createStudentAccount, updateStudentAccount, deleteStudentAccount,
  serveProfileImage,
};
