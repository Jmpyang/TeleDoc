
const Doctor = require('../models/Doctor');
const { supabase } = require('../../config/supabaseClient');
const jwt = require('../../utils/jwt');

class DoctorService {
  // Authentication
  async login(email, password) {
    const doctor = await Doctor.findByEmail(email);
    if (!doctor) throw new Error('Invalid credentials');
    const isValid = await doctor.verifyPassword(password);
    if (!isValid) throw new Error('Invalid credentials');
    if (doctor.status !== 'active') throw new Error('Account is not active');
    await doctor.updateLastLogin();
    const token = jwt.generateToken({ id: doctor.id, email: doctor.email, role: doctor.role });
    return { token, doctor: doctor.toJSON() };
  }

  async changePassword(doctorId, currentPassword, newPassword) {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) throw new Error('Doctor not found');
    const isValid = await doctor.verifyPassword(currentPassword);
    if (!isValid) throw new Error('Current password incorrect');
    await doctor.changePassword(newPassword);
    return true;
  }

  // Profile Management
  async getProfile(doctorId) {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) throw new Error('Doctor not found');
    return doctor.toJSON();
  }

  async updateProfile(doctorId, profileData) {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) throw new Error('Doctor not found');
    await doctor.update(profileData);
    return doctor.toJSON();
  }

  // Appointment Management
  async createAppointment(appointmentData) {
    const { data, error } = await supabase
      .from('appointments')
      .insert(appointmentData)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getAppointments(doctorId, status, page = 1, limit = 10) {
    let query = supabase
      .from('appointments')
      .select('*')
      .eq('doctor_id', doctorId);
    if (status) query = query.eq('status', status);
    const { data: appointments, error } = await query;
    if (error) throw error;
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      data: appointments.slice(start, end),
      pagination: {
        total: appointments.length,
        page,
        limit,
        pages: Math.ceil(appointments.length / limit)
      }
    };
  }

  async updateAppointmentStatus(appointmentId, status) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', appointmentId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

module.exports = new DoctorService();

