
const systemAnalyticsService = require('../services/systemAnalyticsService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class SystemAnalyticsController {
  // Dashboard Analytics
  async getDashboardStats(req, res) {
    try {
      const stats = await systemAnalyticsService.getDashboardStats();
      res.status(200).json(stats);
    } catch (error) {
      logger.error('Get dashboard stats failed:', error);
      const formattedError = handleSupabaseError(error, 'Get dashboard stats');
      res.status(400).json(formattedError);
    }
  }

  // Hospital Analytics
  async getHospitalStats(req, res) {
    try {
      const { hospitalId } = req.params;
      const stats = await systemAnalyticsService.getHospitalStats(hospitalId);
      res.status(200).json(stats);
    } catch (error) {
      logger.error('Get hospital stats failed:', error);
      const formattedError = handleSupabaseError(error, 'Get hospital stats');
      res.status(400).json(formattedError);
    }
  }

  // Doctor Analytics
  async getDoctorStats(req, res) {
    try {
      const { doctorId } = req.params;
      const stats = await systemAnalyticsService.getDoctorStats(doctorId);
      res.status(200).json(stats);
    } catch (error) {
      logger.error('Get doctor stats failed:', error);
      const formattedError = handleSupabaseError(error, 'Get doctor stats');
      res.status(400).json(formattedError);
    }
  }

  // Trends & Insights
  async getTrends(req, res) {
    try {
      const { type, period } = req.query;
      const trends = await systemAnalyticsService.getTrends(type, period);
      res.status(200).json(trends);
    } catch (error) {
      logger.error('Get trends failed:', error);
      const formattedError = handleSupabaseError(error, 'Get trends');
      res.status(400).json(formattedError);
    }
  }

  // Export Analytics Report
  async exportReport(req, res) {
    try {
      const { type, format, startDate, endDate } = req.body;
      const report = await systemAnalyticsService.exportReport(type, format, startDate, endDate);
      res.status(200).json(report);
    } catch (error) {
      logger.error('Export report failed:', error);
      const formattedError = handleSupabaseError(error, 'Export report');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new SystemAnalyticsController();

