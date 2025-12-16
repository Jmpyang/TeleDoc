const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const iotDataController = require('../controllers/iotDataController');
const { authenticateJWT } = require('../../middleware/auth');
const { checkRole } = require('../../middleware/roleCheck');

// Device management routes
router.post('/devices', authenticateJWT, checkRole(['admin', 'doctor']), deviceController.registerDevice);
router.get('/devices', authenticateJWT, deviceController.getDevices);
router.get('/devices/:deviceId', authenticateJWT, deviceController.getDeviceDetails);
router.put('/devices/:deviceId', authenticateJWT, checkRole(['admin', 'doctor']), deviceController.updateDevice);
router.delete('/devices/:deviceId', authenticateJWT, checkRole(['admin']), deviceController.deleteDevice);

// IoT data routes
router.post('/data', iotDataController.receiveData); // May not require auth if devices send data
router.get('/data/:deviceId', authenticateJWT, iotDataController.getDeviceData);

module.exports = router;
