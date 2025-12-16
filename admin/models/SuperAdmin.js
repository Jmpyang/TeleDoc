
const { supabase } = require('../../config/supabaseClient');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class SuperAdmin {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.firstName = data.first_name;
    this.lastName = data.last_name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || 'superadmin';
    this.status = data.status || 'active';
    this.lastLogin = data.last_login;
    this.createdAt = data.created_at || new Date().toISOString();
    this.updatedAt = data.updated_at || new Date().toISOString();
  }

  // Create a new super admin
  static async create(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const adminData = {
      id: uuidv4(),
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      password: hashedPassword,
      role: 'superadmin',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data: admin, error } = await supabase
      .from('super_admins')
      .insert([adminData])
      .select()
      .single();
    if (error) throw error;
    return new SuperAdmin(admin);
  }

  // Find super admin by email
  static async findByEmail(email) {
    const { data: admin, error } = await supabase
      .from('super_admins')
      .select('*')
      .eq('email', email)
      .single();
    if (error) throw error;
    return admin ? new SuperAdmin(admin) : null;
  }

  // Find super admin by ID
  static async findById(id) {
    const { data: admin, error } = await supabase
      .from('super_admins')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return admin ? new SuperAdmin(admin) : null;
  }

  // Update super admin profile
  async update(data) {
    const updateData = {
      first_name: data.firstName || this.firstName,
      last_name: data.lastName || this.lastName,
      updated_at: new Date().toISOString()
    };
    const { data: updatedAdmin, error } = await supabase
      .from('super_admins')
      .update(updateData)
      .eq('id', this.id)
      .select()
      .single();
    if (error) throw error;
    Object.assign(this, new SuperAdmin(updatedAdmin));
    return this;
  }

  // Verify password
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  // Change password
  async changePassword(newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const { data: admin, error } = await supabase
      .from('super_admins')
      .update({
        password: hashedPassword,
        updated_at: new Date().toISOString()
      })
      .eq('id', this.id)
      .select()
      .single();
    if (error) throw error;
    this.password = hashedPassword;
    return this;
  }

  // Update last login
  async updateLastLogin() {
    const lastLogin = new Date().toISOString();
    const { error } = await supabase
      .from('super_admins')
      .update({
        last_login: lastLogin,
        updated_at: lastLogin
      })
      .eq('id', this.id);
    if (error) throw error;
    this.lastLogin = lastLogin;
    this.updatedAt = lastLogin;
    return this;
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      role: this.role,
      status: this.status,
      lastLogin: this.lastLogin,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = SuperAdmin;

