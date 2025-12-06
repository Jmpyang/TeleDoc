
const Joi = require('joi');

// Registration schema
const registerAdminDoctorSchema = Joi.object({
  first_name: Joi.string().min(2).max(50).required(),
  last_name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  phone: Joi.string().min(7).max(15).required(),
  hospitalId: Joi.string().required(),
  role: Joi.string().valid('adminDoctor', 'hospitalDoctor').required(),
  status: Joi.string().valid('active', 'inactive', 'pending').default('pending')
});

// Login schema
const loginAdminDoctorSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required()
});

// Profile update schema
const updateProfileSchema = Joi.object({
  first_name: Joi.string().min(2).max(50),
  last_name: Joi.string().min(2).max(50),
  phone: Joi.string().min(7).max(15),
  hospitalId: Joi.string(),
  status: Joi.string().valid('active', 'inactive', 'pending'),
  role: Joi.string().valid('adminDoctor', 'hospitalDoctor')
});

// Change password schema
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().min(8).max(128).required(),
  newPassword: Joi.string().min(8).max(128).required()
});

// Hospital doctor creation schema
const createHospitalDoctorSchema = Joi.object({
  first_name: Joi.string().min(2).max(50).required(),
  last_name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(7).max(15).required(),
  role: Joi.string().valid('hospitalDoctor').required(),
  hospitalId: Joi.string().required(),
  status: Joi.string().valid('active', 'inactive', 'pending').default('pending')
});

module.exports = {
  registerAdminDoctorSchema,
  loginAdminDoctorSchema,
  updateProfileSchema,
  changePasswordSchema,
  createHospitalDoctorSchema
};

