
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); 
const User = require('../../user/models/User'); 
const Doctor = require('../../doctor/models/Doctor'); 
const Facility = require('./Facility'); 

const Appointment = sequelize.define('Appointment', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID, // Link to User ID
        allowNull: false,
        references: {
            model: User,
            key: 'id',
        }
    },
    doctorId: {
        type: DataTypes.UUID, // Link to Doctor ID
        allowNull: false,
        references: {
            model: Doctor,
            key: 'id',
        }
    },
    facilityId: {
        type: DataTypes.UUID, // Optional: Link to Facility ID where appointment takes place
        allowNull: true,
        references: {
            model: Facility,
            key: 'id',
        }
    },
    appointmentDate: {
        type: DataTypes.DATEONLY, // Stores only the date (e.g., 'YYYY-MM-DD')
        allowNull: false,
    },
    appointmentTime: {
        type: DataTypes.TIME, // Stores only the time (e.g., 'HH:MM:SS')
        allowNull: false,
    },
    reason: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('scheduled', 'completed', 'cancelled', 'pending', 'rescheduled'),
        defaultValue: 'scheduled',
        allowNull: false,
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Additional notes for the appointment'
    },
    // Could add fields like: paymentStatus, confirmationCode, etc.
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
    tableName: 'appointments',
});

// Define associations
Appointment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });
Appointment.belongsTo(Facility, { foreignKey: 'facilityId', as: 'facility' });

User.hasMany(Appointment, { foreignKey: 'userId', as: 'appointments' });
Doctor.hasMany(Appointment, { foreignKey: 'doctorId', as: 'appointments' });
Facility.hasMany(Appointment, { foreignKey: 'facilityId', as: 'appointments' });


module.exports = Appointment;