const jwt = require('jsonwebtoken');
const HttpError = require('../utils/http-error');
const asyncHandler = require('../utils/async-handler');

const COOKIE_NAME = 'studyswap_token';

function getToken(req) {
  const authorization = req.headers.authorization;
  if (authorization && authorization.startsWith('Bearer ')) return authorization.slice(7);
  return req.cookies?.[COOKIE_NAME];
}

const authenticate = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw new HttpError(401, 'Authentication is required.');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Your session is invalid or has expired.');
  }

  const result = await req.app.locals.db.query(
    'SELECT id, name, email, role, profile_picture_url, created_at FROM users WHERE id = $1',
    [payload.sub],
  );
  if (result.rowCount === 0) throw new HttpError(401, 'The account for this session no longer exists.');
  req.user = result.rows[0];
  next();
});

function requireRole(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

module.exports = { authenticate, requireRole, COOKIE_NAME };

const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) return next();

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Your session is invalid or has expired.');
  }

  const result = await req.app.locals.db.query(
    'SELECT id, name, email, role, profile_picture_url, created_at FROM users WHERE id = $1',
    [payload.sub],
  );
  if (result.rowCount === 0) throw new HttpError(401, 'The account for this session no longer exists.');
  req.user = result.rows[0];
  next();
});

module.exports.optionalAuthenticate = optionalAuthenticate;
