const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/materials.controller');
const { optionalAuthenticate } = require('../middleware/auth.middleware');

const router = express.Router();
router.get('/:filename', optionalAuthenticate, asyncHandler(controller.serveMaterialFile));
module.exports = router;
