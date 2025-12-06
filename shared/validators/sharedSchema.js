const Joi = require('joi');

// --- Appointment Schemas ---
const createAppointmentSchema = Joi.object({
    userId: Joi.string().uuid().required(),
    doctorId: Joi.string().uuid().required(),
    facilityId: Joi.string().uuid().optional(), // If appointments can be tied to facilities
    appointmentDate: Joi.date().iso().required(),
    appointmentTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(), // HH:MM format
    reason: Joi.string().min(3).max(500).required(),
    status: Joi.string().valid('scheduled', 'completed', 'cancelled', 'pending').default('scheduled'),
});

const updateAppointmentSchema = Joi.object({
    appointmentDate: Joi.date().iso().optional(),
    appointmentTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
    reason: Joi.string().min(3).max(500).optional(),
    status: Joi.string().valid('scheduled', 'completed', 'cancelled', 'pending').optional(),
    notes: Joi.string().max(1000).optional(),
});

// --- Diagnostic Session Schemas ---
const startDiagnosticSessionSchema = Joi.object({
    userId: Joi.string().uuid().required(), // Should come from auth token in practice
    initialSymptoms: Joi.array().items(Joi.string().min(2).max(100)).min(1).required(),
});

const updateDiagnosticSessionSchema = Joi.object({
    symptoms: Joi.array().items(Joi.string().min(2).max(100)).optional(),
    diagnosisResult: Joi.object().optional(),
    status: Joi.string().valid('active', 'in-progress', 'completed', 'cancelled').optional(),
    feedback: Joi.string().max(1000).optional(),
    rating: Joi.number().integer().min(1).max(5).optional(),
});

// --- Notification Schemas ---
const updateNotificationSchema = Joi.object({
    isRead: Joi.boolean().required(),
});


module.exports = {
    createAppointmentSchema,
    updateAppointmentSchema,
    startDiagnosticSessionSchema,
    updateDiagnosticSessionSchema,
    updateNotificationSchema,
};