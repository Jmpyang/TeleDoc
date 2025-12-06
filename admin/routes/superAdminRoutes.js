
const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const auth = require('../../middleware/auth');
const validateInput = require('../../middleware/validateInput');
const superAdminSchema = require('../validators/superAdminSchema');
const { checkRole } = require('../../middleware/roleCheck');

// Auth routes
router.post('/register', validateInput(superAdminSchema.register), superAdminController.register);
router.post('/login', validateInput(superAdminSchema.login), superAdminController.login);
router.post('/reset-password', validateInput(superAdminSchema.resetPassword), superAdminController.resetPassword);
router.post('/change-password', auth, checkRole('superadmin'), validateInput(superAdminSchema.changePassword), superAdminController.changePassword);

// Profile routes
router.get('/profile', auth, checkRole('superadmin'), superAdminController.getProfile);
router.put('/profile', auth, checkRole('superadmin'), validateInput(superAdminSchema.updateProfile), superAdminController.updateProfile);

// Admin management
router.get('/admins', auth, checkRole('superadmin'), superAdminController.listAdmins);
router.get('/admins/:adminId', auth, checkRole('superadmin'), superAdminController.getAdminDetails);
router.put('/admins/:adminId/status', auth, checkRole('superadmin'), validateInput(superAdminSchema.updateAdminStatus), superAdminController.updateAdminStatus);

// System config
router.get('/system-config', auth, checkRole('superadmin'), superAdminController.getSystemConfig);
router.put('/system-config', auth, checkRole('superadmin'), validateInput(superAdminSchema.updateSystemConfig), superAdminController.updateSystemConfig);

// Audit logs
router.get('/audit-logs', auth, checkRole('superadmin'), superAdminController.getAuditLogs);

// System health
router.get('/system-health', auth, checkRole('superadmin'), superAdminController.getSystemHealth);

module.exports = router;

