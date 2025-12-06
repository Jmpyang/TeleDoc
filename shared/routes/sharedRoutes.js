
const express = require('express');
const { authenticateJWT } = require('../../middleware/auth');
const { checkRole } = require('../../middleware/roleCheck');
const dashboardController = require('../controllers/dashboardController');
const notificationController = require('../controllers/notificationController');
const mapController = require('../controllers/mapController');
const diagnosisController = require('../controllers/diagnosisController'); // <-- NEW: Import diagnosis controller

const router = express.Router();

// --- All shared routes typically require authentication ---
router.use(authenticateJWT); // Apply JWT authentication to all shared routes by default

// --- Dashboard Routes ---
// Example: Get dashboard summary for an authenticated user
router.get('/dashboard/:userId', checkRole(['user', 'doctor', 'admin']), dashboardController.getDashboardSummary);

// --- Notification Routes ---
router.get('/notifications', notificationController.getUserNotifications); // Uses query param unreadOnly=true/false
router.put('/notifications/:id/read', notificationController.markNotificationAsRead);
router.put('/notifications/mark-all-read', notificationController.markAllNotificationsAsRead);
// Internal/Admin route for sending notifications (example, can be commented out if not needed)
// router.post('/notification/send', checkRole(['admin', 'doctor']), notificationController.createNotification);

// --- Map & Facility Routes ---
router.get('/map/facilities', mapController.getAllFacilities);
router.get('/map/facilities/nearby', mapController.getNearbyFacilities); // Uses query params: ?latitude=X&longitude=Y&radiusKm=Z
router.get('/map/facilities/:id', mapController.getFacilityById);
// router.get('/map/patient-location', checkRole(['user', 'doctor']), mapController.getPatientLocation); // If implementing patient location tracking

// --- Diagnosis Routes ---
router.post('/diagnosis/analyze', diagnosisController.analyzeSymptoms); // POST /api/diagnosis/analyze
router.get('/diagnosis/report/:id', diagnosisController.getDiagnosisReport); // GET /api/shared/diagnosis/report/:id

module.exports = router;