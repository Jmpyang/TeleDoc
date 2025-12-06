const User = require('../../user/models/User');
const Doctor = require('../../doctor/models/Doctor');
const Appointment = require('../models/Appointment');
const DiagnosticSession = require('../models/DiagnosticSession');
const Notification = require('../models/Notification');
const { AppError } = require('../../utils/appError');
const logger = require('../../utils/logger');
const { Op } = require('sequelize');

const dashboardService = {
    /**
     * Gathers a summary dashboard for a specific user based on their role.
     * @param {string} userId - ID of the authenticated user.
     * @param {string} userRole - Role of the authenticated user ('user', 'doctor', 'admin').
     * @returns {Promise<Object>} Dashboard summary data.
     */
    async getDashboardSummary(userId, userRole) {
        try {
            let summary = {
                personal: {}, // Data specific to the user/doctor
                system: {}    // System-wide data (for admins)
            };

            // Common metrics
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);

            // User-specific metrics
            if (userRole === 'user') {
                const totalAppointments = await Appointment.count({ where: { patientId: userId } });
                const upcomingAppointments = await Appointment.count({
                    where: {
                        patientId: userId,
                        appointmentDate: { [Op.gte]: today },
                        status: { [Op.in]: ['scheduled', 'confirmed'] }
                    }
                });
                const unreadNotifications = await Notification.count({ where: { userId: userId, isRead: false } });
                const totalDiagnosisSessions = await DiagnosticSession.count({ where: { userId: userId } });

                summary.personal = {
                    totalAppointments,
                    upcomingAppointments,
                    unreadNotifications,
                    totalDiagnosisSessions,
                    lastDiagnosisDate: (await DiagnosticSession.max('createdAt', { where: { userId: userId } })) || null
                };
            }

            // Doctor-specific metrics
            if (userRole === 'doctor') {
                const doctorProfile = await Doctor.findOne({ where: { userId: userId } });
                if (!doctorProfile) {
                    throw new AppError('Doctor profile not found.', 404);
                }

                const totalPatients = await Appointment.count({
                    distinct: true,
                    col: 'patientId',
                    where: { doctorId: doctorProfile.id }
                });
                const appointmentsToday = await Appointment.count({
                    where: {
                        doctorId: doctorProfile.id,
                        appointmentDate: {
                            [Op.gte]: today,
                            [Op.lt]: tomorrow
                        },
                        status: { [Op.in]: ['scheduled', 'confirmed'] }
                    }
                });
                const upcomingAppointments = await Appointment.count({
                    where: {
                        doctorId: doctorProfile.id,
                        appointmentDate: { [Op.gte]: tomorrow },
                        status: { [Op.in]: ['scheduled', 'confirmed'] }
                    }
                });
                const unreadNotifications = await Notification.count({ where: { userId: userId, isRead: false } });

                summary.personal = {
                    totalPatients,
                    appointmentsToday,
                    upcomingAppointments,
                    unreadNotifications,
                    specialization: doctorProfile.specialization,
                    status: doctorProfile.status
                };
            }

            // Admin-specific (system-wide) metrics
            if (userRole === 'admin') {
                const totalUsers = await User.count();
                const totalDoctors = await Doctor.count();
                const totalAppointments = await Appointment.count();
                const pendingAppointments = await Appointment.count({ where: { status: 'scheduled' } }); // Assuming 'scheduled' needs confirmation
                const totalDiagnosisSessions = await DiagnosticSession.count();
                const activeDoctors = await Doctor.count({ where: { status: 'active' } });

                summary.system = {
                    totalUsers,
                    totalDoctors,
                    activeDoctors,
                    totalAppointments,
                    pendingAppointments,
                    totalDiagnosisSessions,
                    appointmentsToday: await Appointment.count({
                        where: {
                            appointmentDate: {
                                [Op.gte]: today,
                                [Op.lt]: tomorrow
                            },
                            status: { [Op.in]: ['scheduled', 'confirmed', 'completed'] }
                        }
                    }),
                    // Could add average rating, most active doctors/users etc.
                };
            }

            logger.info(`Dashboard summary generated for ${userRole} ${userId}`);
            return summary;
        } catch (error) {
            logger.error(`Error generating dashboard summary for ${userRole} ${userId}: ${error.message}`, error);
            if (error instanceof AppError) throw error;
            throw new AppError('Could not retrieve dashboard summary.', 500);
        }
    }
};

module.exports = dashboardService;