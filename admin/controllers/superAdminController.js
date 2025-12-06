const superAdminService = require('../services/superAdminService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class SuperAdminController {
  // Authentication
  async register(req, res) {
    try {
      const adminData = req.body;
      const result = await superAdminService.registerSuperAdmin(adminData);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Super admin registration failed:', error);
      const formattedError = handleSupabaseError(error, 'Register admin');
      res.status(400).json(formattedError);
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await superAdminService.login(email, password);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Super admin login failed:', error);
      res.status(401).json({ message: 'Invalid credentials' });
    }
  }

  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;
      await superAdminService.resetPassword(token, newPassword);
      res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
      logger.error('Password reset failed:', error);
      const formattedError = handleSupabaseError(error, 'Reset password');
      res.status(400).json(formattedError);
    }
  }

  async changePassword(req, res) {
    try {
      const adminId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      await superAdminService.changePassword(adminId, currentPassword, newPassword);
      res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
      logger.error('Password change failed:', error);
      const formattedError = handleSupabaseError(error, 'Change password');
      res.status(400).json(formattedError);
    }
  }

  // Profile Management
  async getProfile(req, res) {
    try {
      const adminId = req.user.id;
      const profile = await superAdminService.getProfile(adminId);
      res.status(200).json(profile);
    } catch (error) {
      logger.error('Get profile failed:', error);
      const formattedError = handleSupabaseError(error, 'Get profile');
      res.status(400).json(formattedError);
    }
  }

  async updateProfile(req, res) {
    try {
      const adminId = req.user.id;
      const profileData = req.body;
      const result = await superAdminService.updateProfile(adminId, profileData);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update profile failed:', error);
      const formattedError = handleSupabaseError(error, 'Update profile');
      res.status(400).json(formattedError);
    }
  }

  // Admin Management
  async listAdmins(req, res) {
    try {
      const { page, limit, status } = req.query;
      const admins = await superAdminService.listAdmins(page, limit, status);
      res.status(200).json(admins);
    } catch (error) {
      logger.error('List admins failed:', error);
      const formattedError = handleSupabaseError(error, 'List admins');
      res.status(400).json(formattedError);
    }
  }

  async getAdminDetails(req, res) {
    try {
      const { adminId } = req.params;
      const admin = await superAdminService.getAdminDetails(adminId);
      res.status(200).json(admin);
    } catch (error) {
      logger.error('Get admin details failed:', error);
      const formattedError = handleSupabaseError(error, 'Get admin details');
      res.status(400).json(formattedError);
    }
  }

  async updateAdminStatus(req, res) {
    try {
      const { adminId } = req.params;
      const { status } = req.body;
      const result = await superAdminService.updateAdminStatus(adminId, status);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update admin status failed:', error);
      const formattedError = handleSupabaseError(error, 'Update status');
      res.status(400).json(formattedError);
    }
  }

  // System Configuration
  async getSystemConfig(req, res) {
    try {
      const config = await superAdminService.getSystemConfig();
      res.status(200).json(config);
    } catch (error) {
      logger.error('Get system config failed:', error);
      const formattedError = handleSupabaseError(error, 'Get config');
      res.status(400).json(formattedError);
    }
  }

  async updateSystemConfig(req, res) {
    try {
      const configData = req.body;
      const result = await superAdminService.updateSystemConfig(configData);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update system config failed:', error);
      const formattedError = handleSupabaseError(error, 'Update config');
      res.status(400).json(formattedError);
    }
  }

  // Audit Logs
  async getAuditLogs(req, res) {
    try {
      const { startDate, endDate, type, page, limit } = req.query;
      const logs = await superAdminService.getAuditLogs(startDate, endDate, type, page, limit);
      res.status(200).json(logs);
    } catch (error) {
      logger.error('Get audit logs failed:', error);
      const formattedError = handleSupabaseError(error, 'Get logs');
      res.status(400).json(formattedError);
    }
  }

  // System Health
  async getSystemHealth(req, res) {
    try {
      const health = await superAdminService.getSystemHealth();
      res.status(200).json(health);
    } catch (error) {
      logger.error('Get system health failed:', error);
      const formattedError = handleSupabaseError(error, 'Get health');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new SuperAdminController();

