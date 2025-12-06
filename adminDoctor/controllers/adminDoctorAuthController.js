
const adminDoctorService = require('../services/adminDoctorService');
const { handleSupabaseError } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

class AdminDoctorAuthController {
  // Register admin doctor
  async register(req, res) {
    try {
      const doctorData = req.body;
      const result = await adminDoctorService.registerAdminDoctor(doctorData);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Admin doctor registration failed:', error);
      const formattedError = handleSupabaseError(error, 'Register doctor');
      res.status(400).json(formattedError);
    }
  }

  // Login admin doctor
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await adminDoctorService.login(email, password);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Admin doctor login failed:', error);
      res.status(401).json({ message: 'Invalid credentials' });
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const doctorId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      await adminDoctorService.changePassword(doctorId, currentPassword, newPassword);
      res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
      logger.error('Change password failed:', error);
      const formattedError = handleSupabaseError(error, 'Change password');
      res.status(400).json(formattedError);
    }
  }

  // Get profile
  async getProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const profile = await adminDoctorService.getProfile(doctorId);
      res.status(200).json(profile);
    } catch (error) {
      logger.error('Get profile failed:', error);
      const formattedError = handleSupabaseError(error, 'Get profile');
      res.status(400).json(formattedError);
    }
  }

  // Update profile
  async updateProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const profileData = req.body;
      const result = await adminDoctorService.updateProfile(doctorId, profileData);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Update profile failed:', error);
      const formattedError = handleSupabaseError(error, 'Update profile');
      res.status(400).json(formattedError);
    }
  }
}

module.exports = new AdminDoctorAuthController();

