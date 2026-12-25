const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/materials.controller');
const upload = require('../middleware/upload.middleware');
const { authenticate, optionalAuthenticate, requireRole } = require('../middleware/auth.middleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();
const studentOnly = [authenticate, requireRole(USER_ROLES.STUDENT)];
const materialUpload = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

router.get('/', asyncHandler(controller.listPublicMaterials));
router.get('/mine', ...studentOnly, asyncHandler(controller.listMyMaterials));
router.get('/:id', optionalAuthenticate, asyncHandler(controller.getMaterial));
router.post('/', ...studentOnly, materialUpload, asyncHandler(controller.createMaterial));
router.put('/:id', ...studentOnly, materialUpload, asyncHandler(controller.updateMaterial));
router.delete('/:id', ...studentOnly, asyncHandler(controller.deleteMaterial));

module.exports = router;
