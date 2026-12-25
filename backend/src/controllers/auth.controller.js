const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const HttpError = require('../utils/http-error');
const { validateRegistration, validateLogin } = require('../utils/validation');
const { COOKIE_NAME } = require('../middleware/auth.middleware');
const { validateProfilePicture, cleanupProfileFile } = require('./profile.controller');

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function register(req, res) {
  try {
    const validation = validateRegistration(req.body);
    if (!validation.valid) throw new HttpError(400, 'Please correct the registration details.', validation.errors);
    const pictureUrl = await validateProfilePicture(req.file, { required: true });
    const { name, email, password } = validation.values;
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await req.app.locals.db.query(
      `INSERT INTO users (name, email, password_hash, role, profile_picture_url)
       VALUES ($1, $2, $3, 'Student', $4)
       RETURNING id, name, email, role, profile_picture_url, created_at`,
      [name, email, passwordHash, pictureUrl],
    );
    const user = result.rows[0];
    setAuthCookie(res, createToken(user.id));
    res.status(201).json({ success: true, message: 'Student account created successfully.', data: { user } });
  } catch (error) {
    await cleanupProfileFile(req.file);
    throw error;
  }
}

async function login(req, res) {
  const validation = validateLogin(req.body);
  if (!validation.valid) throw new HttpError(400, 'Please provide a valid email and password.', validation.errors);
  const { email, password } = validation.values;

  const result = await req.app.locals.db.query(
    'SELECT id, name, email, password_hash, role, profile_picture_url, created_at FROM users WHERE email = $1',
    [email],
  );
  const user = result.rows[0];
  const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!passwordMatches) throw new HttpError(401, 'Email or password is incorrect.');

  setAuthCookie(res, createToken(user.id));
  delete user.password_hash;
  res.json({ success: true, message: 'Login successful.', data: { user } });
}

function logout(req, res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
}

function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

module.exports = { register, login, logout, me };
