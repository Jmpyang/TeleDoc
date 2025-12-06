
const AdminDoctor = require('../models/AdminDoctor');
const jwt = require('../../utils/jwt');
const logger = require('../../utils/logger');
const { withRetry, supabase } = require('../../config/supabaseClient');
const email = require('../../utils/email');

class AdminDoctorService {
  // Authentication and Profile Management
  async registerAdminDoctor(doctorData) {
    return await withRetry(async () => {
      const existingDoctor = await AdminDoctor.findByEmail(doctorData.email);
      if (existingDoctor) {
        throw new Error('Email already registered');
      }
      const doctor = await AdminDoctor.create(doctorData);
      await email.sendVerificationEmail(doctor.email, doctor.id);
      return doctor.toJSON();
    });
  }

  async login(email, password) {
    return await withRetry(async () => {
      const doctor = await AdminDoctor.findByEmail(email);
      if (!doctor) {
        throw new Error('Invalid credentials');
      }
      const isValidPassword = await doctor.verifyPassword(password);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }
      if (doctor.status !== 'active') {
        throw new Error('Account is not active');
      }
      await doctor.updateLastLogin();
      const token = jwt.generateToken({
        id: doctor.id,
        email: doctor.email,
        role: doctor.role,
        hospitalId: doctor.hospitalId
      });
      return {
        token,
        doctor: doctor.toJSON()
      };
    });
  }

  async changePassword(doctorId, currentPassword, newPassword) {
    return await withRetry(async () => {
      const doctor = await AdminDoctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      const isValid = await doctor.verifyPassword(currentPassword);
      if (!isValid) throw new Error('Current password incorrect');
      await doctor.changePassword(newPassword);
      return true;
    });
  }

  async getProfile(doctorId) {
    return await withRetry(async () => {
      const doctor = await AdminDoctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      return doctor.toJSON();
    });
  }

  async updateProfile(doctorId, profileData) {
    return await withRetry(async () => {
      const doctor = await AdminDoctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      await doctor.update(profileData);
      return doctor.toJSON();
    });
  }

  // Hospital Doctor Management
  async createHospitalDoctor(hospitalId, doctorData) {
    return await withRetry(async () => {
      const { data: hospital } = await supabase
        .from('hospitals')
        .select('id')
        .eq('id', hospitalId)
        .single();
      if (!hospital) {
        throw new Error('Hospital not found');
      }
      const doctor = await AdminDoctor.create({
        ...doctorData,
        hospitalId
      });
      return doctor.toJSON();
    });
  }

  async getHospitalDashboard(hospitalId, timeframe) {
    return await withRetry(async () => {
      const [
        patientStats,
        appointmentStats,
        deviceStats,
        performanceStats
      ] = await Promise.all([
        this.getPatientStatistics(hospitalId),
        this.getAppointmentAnalytics(hospitalId, timeframe),
        this.getDeviceUtilization(hospitalId),
        this.getDoctorPerformanceOverview(hospitalId, 'day')
      ]);
      return {
        patients: patientStats,
        appointments: appointmentStats,
        devices: deviceStats,
        performance: performanceStats,
        updatedAt: new Date().toISOString()
      };
    });
  }

  async getPatientStatistics(hospitalId, startDate, endDate) {
    return await withRetry(async () => {
      const query = supabase
        .from('diagnostic_sessions')
        .select('id, patient:patients(id, first_name, last_name), status, diagnosis, created_at')
        .eq('hospital_id', hospitalId);
      if (startDate) query.gte('created_at', startDate);
      if (endDate) query.lte('created_at', endDate);
      const { data, error } = await query;
      if (error) throw error;
      return this.processPatientStats(data);
    });
  }

  async getDiagnosticStatistics(hospitalId, startDate, endDate, type) {
    return await withRetry(async () => {
      const query = supabase
        .from('diagnostic_sessions')
        .select('id, type, status, diagnosis, duration, created_at, doctor:doctors(id, first_name, last_name)')
        .eq('hospital_id', hospitalId);
      if (type) query.eq('type', type);
      if (startDate) query.gte('created_at', startDate);
      if (endDate) query.lte('created_at', endDate);
      const { data, error } = await query;
      if (error) throw error;
      return this.processDiagnosticStats(data);
    });
  }

  async getDoctorPerformanceOverview(hospitalId, period, limit) {
    return await withRetry(async () => {
      const { data: doctors, error } = await supabase
        .from('admin_doctors')
        .select('id, first_name, last_name, diagnostic_sessions(id, status, duration, created_at)')
        .eq('hospital_id', hospitalId)
        .limit(limit);
      if (error) throw error;
      return this.processDoctorPerformance(doctors, period);
    });
  }

  async getDeviceUtilization(hospitalId, startDate, endDate) {
    return await withRetry(async () => {
      const query = supabase
        .from('devices')
        .select('id, type, status, last_maintenance, diagnostic_sessions(id, status, duration, created_at)')
        .eq('hospital_id', hospitalId);
      const { data, error } = await query;
      if (error) throw error;
      return this.processDeviceStats(data, startDate, endDate);
    });
  }

  async getAppointmentAnalytics(hospitalId, timeframe) {
    return await withRetry(async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('id, status, scheduled_time, actual_duration, doctor:doctors(id, first_name, last_name)')
        .eq('hospital_id', hospitalId);
      if (error) throw error;
      return this.processAppointmentAnalytics(data, timeframe);
    });
  }

  async getResourceUtilization(hospitalId) {
    return await withRetry(async () => {
      const [devices, doctors, rooms] = await Promise.all([
        this.getDeviceUtilization(hospitalId),
        this.getDoctorPerformanceOverview(hospitalId, 'day'),
        this.getRoomUtilization(hospitalId)
      ]);
      return {
        devices,
        doctors,
        rooms,
        updatedAt: new Date().toISOString()
      };
    });
  }

  async getInsightsAndTrends(hospitalId, type, period) {
    return await withRetry(async () => {
      const insightTypes = {
        patient: () => this.getPatientTrends(hospitalId, period),
        diagnostic: () => this.getDiagnosticTrends(hospitalId, period),
        performance: () => this.getPerformanceTrends(hospitalId, period),
        resource: () => this.getResourceTrends(hospitalId, period)
      };
      if (!insightTypes[type]) {
        throw new Error('Invalid insight type');
      }
      return await insightTypes[type]();
    });
  }

  async exportOverviewReport(hospitalId, type, format, startDate, endDate) {
    return await withRetry(async () => {
      const data = await this.getReportData(hospitalId, type, startDate, endDate);
      const report = await this.generateReport(data, format);
      return {
        report,
        metadata: {
          type,
          format,
          generatedAt: new Date().toISOString(),
          period: { startDate, endDate }
        }
      };
    });
  }

  // Private helper methods for processing statistics
  processPatientStats(data) {
    return {
      total: data.length,
      uniquePatients: new Set(data.map(session => session.patient.id)).size,
      statusBreakdown: this.getStatusBreakdown(data),
      diagnosisDistribution: this.getDiagnosisDistribution(data),
      timeline: this.getTimeline(data)
    };
  }

  processDiagnosticStats(data) {
    return {
      total: data.length,
      byType: this.groupByType(data),
      averageDuration: this.calculateAverageDuration(data),
      successRate: this.calculateSuccessRate(data),
      doctorPerformance: this.getDoctorWiseStats(data)
    };
  }

  processDoctorPerformance(data, period) {
    return data.map(doctor => ({
      id: doctor.id,
      name: `${doctor.first_name} ${doctor.last_name}`,
      sessionCount: doctor.diagnostic_sessions.length,
      averageDuration: this.calculateAverageDuration(doctor.diagnostic_sessions),
      successRate: this.calculateSuccessRate(doctor.diagnostic_sessions),
      periodMetrics: this.getPeriodMetrics(doctor.diagnostic_sessions, period)
    }));
  }

  processDeviceStats(data, startDate, endDate) {
    return {
      total: data.length,
      activeDevices: data.filter(device => device.status === 'active').length,
      utilization: this.calculateDeviceUtilization(data, startDate, endDate),
      maintenanceStatus: this.getMaintenanceStatus(data),
      deviceTypeBreakdown: this.getDeviceTypeBreakdown(data)
    };
  }

  processAppointmentAnalytics(data, timeframe) {
    return {
      total: data.length,
      completed: data.filter(apt => apt.status === 'completed').length,
      averageDuration: this.calculateAverageAppointmentDuration(data),
      timeframeDistribution: this.getTimeframeDistribution(data, timeframe),
      doctorLoad: this.getDoctorAppointmentLoad(data)
    };
  }

  // Utility methods for data processing
  getStatusBreakdown(data) {
    return this.groupAndCount(data, 'status');
  }

  getDiagnosisDistribution(data) {
    return this.groupAndCount(data, 'diagnosis');
  }

  getTimeline(data) {
    return this.groupByTimeInterval(data, 'created_at', 'day');
  }

  groupByType(data) {
    return this.groupAndCount(data, 'type');
  }

  calculateAverageDuration(sessions) {
    if (!sessions.length) return 0;
    const totalDuration = sessions.reduce((sum, session) => sum + (session.duration || 0), 0);
    return totalDuration / sessions.length;
  }

  calculateSuccessRate(sessions) {
    if (!sessions.length) return 0;
    const successful = sessions.filter(session => session.status === 'completed').length;
    return (successful / sessions.length) * 100;
  }

  getPeriodMetrics(sessions, period) {
    return this.groupByTimeInterval(sessions, 'created_at', period);
  }

  groupAndCount(data, field) {
    return data.reduce((acc, item) => {
      const key = item[field];
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }

  groupByTimeInterval(data, timeField, interval) {
    // Implementation for grouping data by time intervals
    return {};
  }

  // Private methods for trends analysis
  async getPatientTrends(hospitalId, period) {
    // Implementation for patient trends
    return {};
  }

  async getDiagnosticTrends(hospitalId, period) {
    // Implementation for diagnostic trends
    return {};
  }

  async getPerformanceTrends(hospitalId, period) {
    // Implementation for performance trends
    return {};
  }

  async getResourceTrends(hospitalId, period) {
    // Implementation for resource trends
    return {};
  }

  async getRoomUtilization(hospitalId) {
    // Implementation for room utilization
    return {};
  }

  async getReportData(hospitalId, type, startDate, endDate) {
    // Implementation for gathering report data
    return {};
  }

  async generateReport(data, format) {
    // Implementation for report generation based on format (PDF, CSV, etc.)
    return {};
  }
}

module.exports = new AdminDoctorService();

