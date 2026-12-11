const express = require('express');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/subjects.controller');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { USER_ROLES } = require('../config/constants');

const router = express.Router();
router.get('/', asyncHandler(controller.listSubjects));
router.post('/', authenticate, requireRole(USER_ROLES.ADMIN), asyncHandler(controller.createSubject));
router.put('/:id', authenticate, requireRole(USER_ROLES.ADMIN), asyncHandler(controller.updateSubject));
router.delete('/:id', authenticate, requireRole(USER_ROLES.ADMIN), asyncHandler(controller.deleteSubject));

module.exports = router;
