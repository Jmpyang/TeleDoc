
const { supabase } = require('../../config/supabaseClient');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class AdminDoctor {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.firstName = data.first_name;
    this.lastName = data.last_name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || 'admin_doctor';
    this.status = data.status || 'pending';
    this.hospitalId = data.hospital_id;
    this.specialization = data.specialization;
    this.createdAt = data.created_at || new Date().toISOString();
    this.updatedAt = data.updated_at || new Date().toISOString();
  }

  // Create a new admin doctor
  static async create(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const doctorData = {
      id: uuidv4(),
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      password: hashedPassword,
      role: 'admin_doctor',
      status: data.status || 'pending',
      hospital_id: data.hospitalId,
      specialization: data.specialization,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data: doctor, error } = await supabase
      .from('admin_doctors')
      .insert([doctorData])
      .select()
      .single();
    if (error) throw error;
    return new AdminDoctor(doctor);
  }

  // Find admin doctor by email
  static async findByEmail(email) {
    const { data: doctor, error } = await supabase
      .from('admin_doctors')
      .select('*')
      .eq('email', email)
      .single();
    if (error) throw error;
    return doctor ? new AdminDoctor(doctor) : null;
  }

  // Find admin doctor by ID
  static async findById(id) {
    const { data: doctor, error } = await supabase
      .from('admin_doctors')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return doctor ? new AdminDoctor(doctor) : null;
  }

  // Update admin doctor profile
  async update(data) {
    const updateData = {
      first_name: data.firstName || this.firstName,
      last_name: data.lastName || this.lastName,
      specialization: data.specialization || this.specialization,
      updated_at: new Date().toISOString()
    };
    const { data: updatedDoctor, error } = await supabase
      .from('admin_doctors')
      .update(updateData)
      .eq('id', this.id)
      .select()
      .single();
    if (error) throw error;
    Object.assign(this, new AdminDoctor(updatedDoctor));
    return this;
  }

  // Verify password
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  // Change password
  async changePassword(newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const { data: doctor, error } = await supabase
      .from('admin_doctors')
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
      .from('admin_doctors')
      .update({
        last_login: lastLogin,
        updated_at: lastLogin
      })
      .eq('id', this.id);
    if (error) throw error;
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
      hospitalId: this.hospitalId,
      specialization: this.specialization,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = AdminDoctor;

