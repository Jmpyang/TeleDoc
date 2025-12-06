
const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const validateInput = require('../../middleware/validateInput');
const doctorAuthController = require('../controllers/doctorAuthController');
const doctorProfileController = require('../controllers/doctorProfileController');
const appointmentController = require('../controllers/appointmentController');
const { loginAdminDoctorSchema, changePasswordSchema, updateProfileSchema } = require('../validators/doctorSchema');

// Authentication
router.post('/login', validateInput(loginAdminDoctorSchema), doctorAuthController.login);
router.post('/change-password', auth, validateInput(changePasswordSchema), doctorAuthController.changePassword);

// Profile
router.get('/profile', auth, doctorProfileController.getProfile);
router.put('/profile', auth, validateInput(updateProfileSchema), doctorProfileController.updateProfile);

// Appointments
router.post('/appointments', auth, appointmentController.createAppointment);
router.get('/appointments', auth, appointmentController.getAppointments);
router.put('/appointments/:appointmentId/status', auth, appointmentController.updateAppointmentStatus);

module.exports = router;

