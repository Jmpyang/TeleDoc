
const { supabase } = require('../../config/supabaseClient');
const logger = require('../../utils/logger');

module.exports = {
  async createAppointment(req, res) {
    try {
      const { patientId, doctorId, scheduledTime, reason } = req.body;
      const { data, error } = await supabase
        .from('appointments')
        .insert({ patient_id: patientId, doctor_id: doctorId, scheduled_time: scheduledTime, reason })
        .select()
        .single();
      if (error) throw error;
      res.status(201).json({ appointment: data });
    } catch (err) {
      logger.error('Create appointment failed:', err);
      res.status(400).json({ error: err.message });
    }
  },

  async getAppointments(req, res) {
    try {
      const { doctorId, status, page = 1, limit = 10 } = req.query;
      let query = supabase
        .from('appointments')
        .select('*')
        .eq('doctor_id', doctorId);
      if (status) query = query.eq('status', status);
      const { data, error } = await query;
      if (error) throw error;
      const start = (page - 1) * limit;
      const end = start + limit;
      res.json({
        data: data.slice(start, end),
        pagination: {
          total: data.length,
          page,
          limit,
          pages: Math.ceil(data.length / limit)
        }
      });
    } catch (err) {
      logger.error('Get appointments failed:', err);
      res.status(400).json({ error: err.message });
    }
  },

  async updateAppointmentStatus(req, res) {
    try {
      const { appointmentId } = req.params;
      const { status } = req.body;
      const { data, error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId)
        .select()
        .single();
      if (error) throw error;
      res.json({ appointment: data });
    } catch (err) {
      logger.error('Update appointment status failed:', err);
      res.status(400).json({ error: err.message });
    }
  }
};

