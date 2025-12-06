const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); // Import the sequelize instance

const Facility = sequelize.define('Facility', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    city: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    country: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Kenya' // Assuming primary focus is Kenya
    },
    phoneNumber: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
            isEmail: true,
        },
    },
    type: {
        type: DataTypes.ENUM('hospital', 'clinic', 'pharmacy', 'laboratory', 'rehab_center', 'other'),
        allowNull: false,
        defaultValue: 'hospital',
    },
    latitude: {
        type: DataTypes.DECIMAL(10, 8), // Precision for geographical coordinates
        allowNull: true,
    },
    longitude: {
        type: DataTypes.DECIMAL(11, 8), // Precision for geographical coordinates
        allowNull: true,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    // Could add: operatingHours (JSONB), servicesOffered (JSONB array), images (array of URLs)
}, {
    timestamps: true,
    tableName: 'facilities',
});

// Associations defined in Appointment.js (Facility.hasMany(Appointment))
// Could also have Facility.hasMany(Doctor) if doctors are explicitly tied to one facility

module.exports = Facility;