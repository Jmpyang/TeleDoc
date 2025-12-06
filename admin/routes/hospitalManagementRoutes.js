const express = require('express');
const router = express.Router();
const hospitalManagementController = require('../controllers/hospitalManagementController');
const auth = require('../../middleware/auth');
const validateInput = require('../../middleware/validateInput');
const hospitalManagementSchema = require('../validators/hospitalManagementSchema');
const { checkRole } = require('../../middleware/roleCheck');

// Hospital CRUD
router.post('/', auth, checkRole('superadmin'), validateInput(hospitalManagementSchema.createHospital), hospitalManagementController.createHospital);
router.get('/', auth, checkRole('superadmin'), hospitalManagementController.getHospitals);
router.get('/:hospitalId', auth, checkRole('superadmin'), hospitalManagementController.getHospitalDetails);
router.put('/:hospitalId', auth, checkRole('superadmin'), validateInput(hospitalManagementSchema.updateHospital), hospitalManagementController.updateHospital);
router.put('/:hospitalId/status', auth, checkRole('superadmin'), validateInput(hospitalManagementSchema.updateHospitalStatus), hospitalManagementController.updateHospitalStatus);

// Department Management
router.get('/:hospitalId/departments', auth, checkRole('superadmin'), hospitalManagementController.getDepartments);
router.post('/:hospitalId/departments', auth, checkRole('superadmin'), validateInput(hospitalManagementSchema.addDepartment), hospitalManagementController.addDepartment);
router.put('/:hospitalId/departments/:departmentId', auth, checkRole('superadmin'), validateInput(hospitalManagementSchema.updateDepartment), hospitalManagementController.updateDepartment);
router.delete('/:hospitalId/departments/:departmentId', auth, checkRole('superadmin'), hospitalManagementController.deleteDepartment);

module.exports = router;
