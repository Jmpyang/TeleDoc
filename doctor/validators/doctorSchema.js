
const Joi = require('joi');

// Login schema
const loginDoctorSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required()
});

// Change password schema
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().min(8).max(128).required(),
  newPassword: Joi.string().min(8).max(128).required()
});

// Profile update schema
const updateProfileSchema = Joi.object({
  first_name: Joi.string().min(2).max(50),
  last_name: Joi.string().min(2).max(50),
  phone: Joi.string().min(7).max(15),
  specialization: Joi.string().max(100),
  status: Joi.string().valid('active', 'inactive', 'pending'),
  role: Joi.string().valid('doctor')
});

// Appointment creation schema
const createAppointmentSchema = Joi.object({
  patientId: Joi.string().required(),
  doctorId: Joi.string().required(),
  scheduledTime: Joi.date().iso().required(),
  reason: Joi.string().max(255).required()
});

module.exports = {
  loginDoctorSchema,
  changePasswordSchema,
  updateProfileSchema,
  createAppointmentSchema
};

