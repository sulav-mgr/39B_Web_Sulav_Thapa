const express = require('express');
const rateLimit = require('express-rate-limit');
const asyncHandler = require('../utils/async-handler');
const authController = require('../controllers/auth.controller');
const profileController = require('../controllers/profile.controller');
const profileUpload = require('../middleware/profile-upload.middleware');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Try again later.' },
});

router.post('/register', authLimiter, profileUpload.single('profilePicture'), asyncHandler(authController.register));
router.post('/login', authLimiter, asyncHandler(authController.login));
router.post('/logout', authController.logout);
router.get('/me', authenticate, asyncHandler(authController.me));
router.patch('/profile', authenticate, profileUpload.single('profilePicture'), asyncHandler(profileController.updateOwnProfile));
router.delete('/account', authenticate, asyncHandler(profileController.deleteOwnAccount));

module.exports = router;
