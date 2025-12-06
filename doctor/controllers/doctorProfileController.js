
const Doctor = require('../models/Doctor');
const logger = require('../../utils/logger');

module.exports = {
  async getProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      res.json({ doctor: doctor.toJSON() });
    } catch (err) {
      logger.error('Get doctor profile failed:', err);
      res.status(404).json({ error: err.message });
    }
  },

  async updateProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const profileData = req.body;
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      await doctor.update(profileData);
      res.json({ doctor: doctor.toJSON() });
    } catch (err) {
      logger.error('Update doctor profile failed:', err);
      res.status(400).json({ error: err.message });
    }
  }
};

