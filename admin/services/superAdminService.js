const SuperAdmin = require('../models/SuperAdmin');
const { supabase } = require('../../config/supabaseClient');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

class SuperAdminService {
  // Authentication
  async registerSuperAdmin(adminData) {
    return await SuperAdmin.create(adminData);
  }

  async login(email, password) {
    const admin = await SuperAdmin.findByEmail(email);
    if (!admin) throw new Error('Invalid credentials');
    const isValid = await admin.verifyPassword(password);
    if (!isValid) throw new Error('Invalid credentials');
    await admin.updateLastLogin();
    return admin.toJSON();
  }

  async resetPassword(token, newPassword) {
    // Implement token validation logic as needed
    // For demo, assume token is admin ID
    const admin = await SuperAdmin.findById(token);
    if (!admin) throw new Error('Invalid token');
    await admin.changePassword(newPassword);
    return true;
  }

  async changePassword(adminId, currentPassword, newPassword) {
    const admin = await SuperAdmin.findById(adminId);
    if (!admin) throw new Error('Admin not found');
    const isValid = await admin.verifyPassword(currentPassword);
    if (!isValid) throw new Error('Current password incorrect');
    await admin.changePassword(newPassword);
    return true;
  }

  // Profile Management
  async getProfile(adminId) {
    const admin = await SuperAdmin.findById(adminId);
    if (!admin) throw new Error('Admin not found');
    return admin.toJSON();
  }

  async updateProfile(adminId, profileData) {
    const admin = await SuperAdmin.findById(adminId);
    if (!admin) throw new Error('Admin not found');
    await admin.update(profileData);
    return admin.toJSON();
  }

  // Admin Management
  async listAdmins(page = 1, limit = 10, status) {
    let query = supabase
      .from('super_admins')
      .select('*');
    if (status) query = query.eq('status', status);
    const { data: admins, error } = await query;
    if (error) throw error;
    // Simple pagination
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      data: admins.slice(start, end),
      pagination: {
        total: admins.length,
        page,
        limit,
        pages: Math.ceil(admins.length / limit)
      }
    };
  }

  async getAdminDetails(adminId) {
    const admin = await SuperAdmin.findById(adminId);
    if (!admin) throw new Error('Admin not found');
    return admin.toJSON();
  }

  async updateAdminStatus(adminId, status) {
    const admin = await SuperAdmin.findById(adminId);
    if (!admin) throw new Error('Admin not found');
    await admin.update({ status });
    return admin.toJSON();
  }

  // System Configuration
  async getSystemConfig() {
    const { data: config, error } = await supabase
      .from('system_config')
      .select('*')
      .single();
    if (error) throw error;
    return config;
  }

  async updateSystemConfig(configData) {
    const { data: config, error } = await supabase
      .from('system_config')
      .update(configData)
      .select()
      .single();
    if (error) throw error;
    return config;
  }

  // Audit Logs
  async getAuditLogs(startDate, endDate, type, page = 1, limit = 20) {
    let query = supabase
      .from('audit_logs')
      .select('*');
    if (type) query = query.eq('type', type);
    if (startDate) query = query.gte('created_at', startDate);
    if (endDate) query = query.lte('created_at', endDate);
    const { data: logs, error } = await query;
    if (error) throw error;
    // Simple pagination
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      data: logs.slice(start, end),
      pagination: {
        total: logs.length,
        page,
        limit,
        pages: Math.ceil(logs.length / limit)
      }
    };
  }

  // System Health
  async getSystemHealth() {
    // Example: gather health info from various tables
    const { data: hospitals, error: hospitalError } = await supabase
      .from('hospitals')
      .select('id');
    const { data: admins, error: adminError } = await supabase
      .from('super_admins')
      .select('id');
    if (hospitalError || adminError) throw hospitalError || adminError;
    return {
      hospitals: hospitals.length,
      admins: admins.length,
      status: 'healthy',
      checkedAt: new Date().toISOString()
    };
  }
}

module.exports = new SuperAdminService();

