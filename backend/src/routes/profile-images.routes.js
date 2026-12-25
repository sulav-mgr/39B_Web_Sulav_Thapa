const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/profile.controller');

const router = express.Router();
router.get('/:filename', asyncHandler(controller.serveProfileImage));
module.exports = router;
