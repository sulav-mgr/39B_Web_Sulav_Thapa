const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/admin.controller');
const profileController = require('../controllers/profile.controller');
const profileUpload = require('../middleware/profile-upload.middleware');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();
router.use(authenticate, requireRole(USER_ROLES.ADMIN));
router.get('/users', asyncHandler(profileController.listStudentAccounts));
router.post('/users', profileUpload.single('profilePicture'), asyncHandler(profileController.createStudentAccount));
router.patch('/users/:id', profileUpload.single('profilePicture'), asyncHandler(profileController.updateStudentAccount));
router.delete('/users/:id', asyncHandler(profileController.deleteStudentAccount));
router.get('/materials', asyncHandler(controller.listAdminMaterials));
router.patch('/materials/:id/status', asyncHandler(controller.reviewMaterial));
router.delete('/materials/:id', asyncHandler(controller.deleteAnyMaterial));

module.exports = router;
