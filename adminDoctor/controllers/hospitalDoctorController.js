
const adminDoctorService = require('../services/adminDoctorService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class HospitalDoctorController {
  // Create hospital doctor
  async createHospitalDoctor(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const doctorData = req.body;
      const result = await adminDoctorService.createHospitalDoctor(hospitalId, doctorData);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Create hospital doctor failed:', error);
      const formattedError = handleSupabaseError(error, 'Create doctor');
      res.status(400).json(formattedError);
    }
  }

  // Get hospital dashboard
  async getHospitalDashboard(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { timeframe } = req.query;
      const dashboard = await adminDoctorService.getHospitalDashboard(hospitalId, timeframe);
      res.status(200).json(dashboard);
    } catch (error) {
      logger.error('Get hospital dashboard failed:', error);
      const formattedError = handleSupabaseError(error, 'Get dashboard');
      res.status(400).json(formattedError);
    }
  }

  // Get patient statistics
  async getPatientStatistics(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { startDate, endDate } = req.query;
      const stats = await adminDoctorService.getPatientStatistics(hospitalId, startDate, endDate);
      res.status(200).json(stats);
    } catch (error) {
      logger.error('Get patient statistics failed:', error);
      const formattedError = handleSupabaseError(error, 'Get patient stats');
      res.status(400).json(formattedError);
    }
  }

  // Get diagnostic statistics
  async getDiagnosticStatistics(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { startDate, endDate, type } = req.query;
      const stats = await adminDoctorService.getDiagnosticStatistics(hospitalId, startDate, endDate, type);
      res.status(200).json(stats);
    } catch (error) {
      logger.error('Get diagnostic statistics failed:', error);
      const formattedError = handleSupabaseError(error, 'Get diagnostic stats');
      res.status(400).json(formattedError);
    }
  }

  // Get doctor performance overview
  async getDoctorPerformanceOverview(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { period, limit } = req.query;
      const overview = await adminDoctorService.getDoctorPerformanceOverview(hospitalId, period, limit);
      res.status(200).json(overview);
    } catch (error) {
      logger.error('Get doctor performance overview failed:', error);
      const formattedError = handleSupabaseError(error, 'Get performance');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new HospitalDoctorController();

