
const express = require('express');
const router = express.Router();
const adminDoctorAuthController = require('../controllers/adminDoctorAuthController');
const hospitalDoctorController = require('../controllers/hospitalDoctorController');
const overviewController = require('../controllers/overviewController');
const auth = require('../../middleware/auth');
const validateInput = require('../../middleware/validateInput');
const adminDoctorSchema = require('../validators/adminDoctorSchema');
const { checkRole } = require('../../middleware/roleCheck');

// Auth routes
router.post('/register', validateInput(adminDoctorSchema.register), adminDoctorAuthController.register);
router.post('/login', validateInput(adminDoctorSchema.login), adminDoctorAuthController.login);
router.post('/change-password', auth, checkRole('admin_doctor'), validateInput(adminDoctorSchema.changePassword), adminDoctorAuthController.changePassword);

// Profile routes
router.get('/profile', auth, checkRole('admin_doctor'), adminDoctorAuthController.getProfile);
router.put('/profile', auth, checkRole('admin_doctor'), validateInput(adminDoctorSchema.updateProfile), adminDoctorAuthController.updateProfile);

// Hospital doctor management
router.post('/hospitals/:hospitalId/doctors', auth, checkRole('admin_doctor'), validateInput(adminDoctorSchema.createHospitalDoctor), hospitalDoctorController.createHospitalDoctor);
router.get('/hospitals/:hospitalId/dashboard', auth, checkRole('admin_doctor'), hospitalDoctorController.getHospitalDashboard);
router.get('/hospitals/:hospitalId/patient-statistics', auth, checkRole('admin_doctor'), hospitalDoctorController.getPatientStatistics);
router.get('/hospitals/:hospitalId/diagnostic-statistics', auth, checkRole('admin_doctor'), hospitalDoctorController.getDiagnosticStatistics);
router.get('/hospitals/:hospitalId/doctor-performance', auth, checkRole('admin_doctor'), hospitalDoctorController.getDoctorPerformanceOverview);

// Overview and analytics
router.get('/hospitals/:hospitalId/resource-utilization', auth, checkRole('admin_doctor'), overviewController.getResourceUtilization);
router.get('/hospitals/:hospitalId/insights', auth, checkRole('admin_doctor'), overviewController.getInsightsAndTrends);
router.post('/hospitals/:hospitalId/export-report', auth, checkRole('admin_doctor'), validateInput(adminDoctorSchema.exportOverviewReport), overviewController.exportOverviewReport);

module.exports = router;

