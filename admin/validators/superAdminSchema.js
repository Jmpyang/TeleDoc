
const Joi = require('joi');

const register = Joi.object({
  firstName: Joi.string().required().min(2).max(50),
  lastName: Joi.string().required().min(2).max(50),
  email: Joi.string().required().email(),
  password: Joi.string().required().min(8).max(100),
});

const login = Joi.object({
  email: Joi.string().required().email(),
  password: Joi.string().required(),
});

const resetPassword = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().required().min(8).max(100),
});

const changePassword = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().required().min(8).max(100),
});

const updateProfile = Joi.object({
  firstName: Joi.string().min(2).max(50),
  lastName: Joi.string().min(2).max(50),
});

const updateAdminStatus = Joi.object({
  status: Joi.string().valid('active', 'inactive', 'pending').required(),
});

const updateSystemConfig = Joi.object({
  maintenanceMode: Joi.boolean(),
  notificationEmail: Joi.string().email(),
  maxLoginAttempts: Joi.number().integer().min(1).max(10),
});

module.exports = {
  register,
  login,
  resetPassword,
  changePassword,
  updateProfile,
  updateAdminStatus,
  updateSystemConfig,
};

