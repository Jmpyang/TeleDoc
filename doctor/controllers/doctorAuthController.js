
const Doctor = require('../models/Doctor');
const jwt = require('../../utils/jwt');
const logger = require('../../utils/logger');

module.exports = {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const doctor = await Doctor.findByEmail(email);
      if (!doctor) throw new Error('Invalid credentials');
      const isValid = await doctor.verifyPassword(password);
      if (!isValid) throw new Error('Invalid credentials');
      if (doctor.status !== 'active') throw new Error('Account is not active');
      await doctor.updateLastLogin();
      const token = jwt.generateToken({ id: doctor.id, email: doctor.email, role: doctor.role });
      res.json({ token, doctor: doctor.toJSON() });
    } catch (err) {
      logger.error('Doctor login failed:', err);
      res.status(401).json({ error: err.message });
    }
  },

  async changePassword(req, res) {
    try {
      const doctorId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) throw new Error('Doctor not found');
      const isValid = await doctor.verifyPassword(currentPassword);
      if (!isValid) throw new Error('Current password incorrect');
      await doctor.changePassword(newPassword);
      res.json({ success: true });
    } catch (err) {
      logger.error('Change password failed:', err);
      res.status(400).json({ error: err.message });
    }
  }
};

