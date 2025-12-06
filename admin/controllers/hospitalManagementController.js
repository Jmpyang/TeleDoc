
const hospitalManagementService = require('../services/hospitalManagementService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class HospitalManagementController {
  // Hospital CRUD
  async createHospital(req, res) {
    try {
      const hospitalData = req.body;
      const result = await hospitalManagementService.createHospital(hospitalData);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Create hospital failed:', error);
      const formattedError = handleSupabaseError(error, 'Create hospital');
      res.status(400).json(formattedError);
    }
  }

  async getHospitals(req, res) {
    try {
      const { page, limit, status } = req.query;
      const hospitals = await hospitalManagementService.getHospitals(page, limit, status);
      res.status(200).json(hospitals);
    } catch (error) {
      logger.error('Get hospitals failed:', error);
      const formattedError = handleSupabaseError(error, 'Get hospitals');
      res.status(400).json(formattedError);
    }
  }

  async getHospitalDetails(req, res) {
    try {
      const { hospitalId } = req.params;
      const hospital = await hospitalManagementService.getHospitalDetails(hospitalId);
      res.status(200).json(hospital);
    } catch (error) {
      logger.error('Get hospital details failed:', error);
      const formattedError = handleSupabaseError(error, 'Get hospital details');
      res.status(400).json(formattedError);
    }
  }

  async updateHospital(req, res) {
    try {
      const { hospitalId } = req.params;
      const hospitalData = req.body;
      const result = await hospitalManagementService.updateHospital(hospitalId, hospitalData);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update hospital failed:', error);
      const formattedError = handleSupabaseError(error, 'Update hospital');
      res.status(400).json(formattedError);
    }
  }

  async updateHospitalStatus(req, res) {
    try {
      const { hospitalId } = req.params;
      const { status } = req.body;
      const result = await hospitalManagementService.updateHospitalStatus(hospitalId, status);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update hospital status failed:', error);
      const formattedError = handleSupabaseError(error, 'Update status');
      res.status(400).json(formattedError);
    }
  }

  // Department Management
  async getDepartments(req, res) {
    try {
      const { hospitalId } = req.params;
      const departments = await hospitalManagementService.getDepartments(hospitalId);
      res.status(200).json(departments);
    } catch (error) {
      logger.error('Get departments failed:', error);
      const formattedError = handleSupabaseError(error, 'Get departments');
      res.status(400).json(formattedError);
    }
  }

  async addDepartment(req, res) {
    try {
      const { hospitalId } = req.params;
      const departmentData = req.body;
      const result = await hospitalManagementService.addDepartment(hospitalId, departmentData);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Add department failed:', error);
      const formattedError = handleSupabaseError(error, 'Add department');
      res.status(400).json(formattedError);
    }
  }

  async updateDepartment(req, res) {
    try {
      const { hospitalId, departmentId } = req.params;
      const departmentData = req.body;
      const result = await hospitalManagementService.updateDepartment(hospitalId, departmentId, departmentData);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update department failed:', error);
      const formattedError = handleSupabaseError(error, 'Update department');
      res.status(400).json(formattedError);
    }
  }

  async deleteDepartment(req, res) {
    try {
      const { hospitalId, departmentId } = req.params;
      await hospitalManagementService.deleteDepartment(hospitalId, departmentId);
      res.status(204).send();
    } catch (error) {
      logger.error('Delete department failed:', error);
      const formattedError = handleSupabaseError(error, 'Delete department');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new HospitalManagementController();

