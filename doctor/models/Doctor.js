
const bcrypt = require('bcryptjs');
const { supabase } = require('../../config/supabaseClient');

class Doctor {
  constructor(data) {
    Object.assign(this, data);
  }

  static async create(doctorData) {
    const hashedPassword = await bcrypt.hash(doctorData.password, 10);
    const { data, error } = await supabase
      .from('doctors')
      .insert({ ...doctorData, password: hashedPassword })
      .select()
      .single();
    if (error) throw error;
    return new Doctor(data);
  }

  static async findByEmail(email) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('email', email)
      .single();
    if (error || !data) return null;
    return new Doctor(data);
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return null;
    return new Doctor(data);
  }

  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  async changePassword(newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const { error } = await supabase
      .from('doctors')
      .update({ password: hashedPassword })
      .eq('id', this.id);
    if (error) throw error;
    this.password = hashedPassword;
  }

  async updateLastLogin() {
    const { error } = await supabase
      .from('doctors')
      .update({ last_login: new Date().toISOString() })
      .eq('id', this.id);
    if (error) throw error;
    this.last_login = new Date().toISOString();
  }

  async update(profileData) {
    const { data, error } = await supabase
      .from('doctors')
      .update(profileData)
      .eq('id', this.id)
      .select()
      .single();
    if (error) throw error;
    Object.assign(this, data);
  }

  toJSON() {
    const { password, ...rest } = this;
    return rest;
  }
}

module.exports = Doctor;

