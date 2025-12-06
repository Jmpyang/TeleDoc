const { supabase } = require('../../config/supabaseClient');
const { v4: uuidv4 } = require('uuid');

class HospitalManagementService {
  // Hospital CRUD
  async createHospital(hospitalData) {
    const data = {
      id: uuidv4(),
      name: hospitalData.name,
      address: hospitalData.address,
      status: hospitalData.status || 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data: hospital, error } = await supabase
      .from('hospitals')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return hospital;
  }

  async getHospitals(page = 1, limit = 10, status) {
    let query = supabase
      .from('hospitals')
      .select('*');
    if (status) query = query.eq('status', status);
    const { data: hospitals, error } = await query;
    if (error) throw error;
    // Simple pagination
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      data: hospitals.slice(start, end),
      pagination: {
        total: hospitals.length,
        page,
        limit,
        pages: Math.ceil(hospitals.length / limit)
      }
    };
  }

  async getHospitalDetails(hospitalId) {
    const { data: hospital, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('id', hospitalId)
      .single();
    if (error) throw error;
    return hospital;
  }

  async updateHospital(hospitalId, hospitalData) {
    const updateData = {
      name: hospitalData.name,
      address: hospitalData.address,
      updated_at: new Date().toISOString()
    };
    const { data: hospital, error } = await supabase
      .from('hospitals')
      .update(updateData)
      .eq('id', hospitalId)
      .select()
      .single();
    if (error) throw error;
    return hospital;
  }

  async updateHospitalStatus(hospitalId, status) {
    const { data: hospital, error } = await supabase
      .from('hospitals')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', hospitalId)
      .select()
      .single();
    if (error) throw error;
    return hospital;
  }

  // Department Management
  async getDepartments(hospitalId) {
    const { data: departments, error } = await supabase
      .from('departments')
      .select('*')
      .eq('hospital_id', hospitalId);
    if (error) throw error;
    return departments;
  }

  async addDepartment(hospitalId, departmentData) {
    const data = {
      id: uuidv4(),
      hospital_id: hospitalId,
      name: departmentData.name,
      head: departmentData.head,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const { data: department, error } = await supabase
      .from('departments')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return department;
  }

  async updateDepartment(hospitalId, departmentId, departmentData) {
    const updateData = {
      name: departmentData.name,
      head: departmentData.head,
      updated_at: new Date().toISOString()
    };
    const { data: department, error } = await supabase
      .from('departments')
      .update(updateData)
      .eq('id', departmentId)
      .eq('hospital_id', hospitalId)
      .select()
      .single();
    if (error) throw error;
    return department;
  }

  async deleteDepartment(hospitalId, departmentId) {
    const { error } = await supabase
      .from('departments')
      .delete()
      .eq('id', departmentId)
      .eq('hospital_id', hospitalId);
    if (error) throw error;
    return true;
  }
}

module.exports = new HospitalManagementService();
