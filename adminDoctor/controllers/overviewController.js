
const adminDoctorService = require('../services/adminDoctorService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class OverviewController {
  // Get resource utilization
  async getResourceUtilization(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const utilization = await adminDoctorService.getResourceUtilization(hospitalId);
      res.status(200).json(utilization);
    } catch (error) {
      logger.error('Get resource utilization failed:', error);
      const formattedError = handleSupabaseError(error, 'Get utilization');
      res.status(400).json(formattedError);
    }
  }

  // Get insights and trends
  async getInsightsAndTrends(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { type, period } = req.query;
      const insights = await adminDoctorService.getInsightsAndTrends(hospitalId, type, period);
      res.status(200).json(insights);
    } catch (error) {
      logger.error('Get insights and trends failed:', error);
      const formattedError = handleSupabaseError(error, 'Get insights');
      res.status(400).json(formattedError);
    }
  }

  // Export overview report
  async exportOverviewReport(req, res) {
    try {
      const hospitalId = req.params.hospitalId;
      const { type, format, startDate, endDate } = req.body;
      const report = await adminDoctorService.exportOverviewReport(hospitalId, type, format, startDate, endDate);
      res.status(200).json(report);
    } catch (error) {
      logger.error('Export overview report failed:', error);
      const formattedError = handleSupabaseError(error, 'Export report');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new OverviewController();

