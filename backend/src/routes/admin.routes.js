const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/admin.controller');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();
router.use(authenticate, requireRole(USER_ROLES.ADMIN));
router.get('/materials', asyncHandler(controller.listAdminMaterials));
router.patch('/materials/:id/status', asyncHandler(controller.reviewMaterial));
router.delete('/materials/:id', asyncHandler(controller.deleteAnyMaterial));

module.exports = router;
