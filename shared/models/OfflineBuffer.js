
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); // Import the sequelize instance
const User = require('../../user/models/User'); // Assuming User model is defined

const OfflineBuffer = sequelize.define('OfflineBuffer', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID, // Link to the user who generated this offline data
        allowNull: true, // Could be system-generated or anonymous if needed
        references: {
            model: User,
            key: 'id',
        }
    },
    dataType: {
        type: DataTypes.STRING, // e.g., 'appointment_create', 'diagnosis_update', 'profile_edit'
        allowNull: false,
        comment: 'Type of data/operation being buffered'
    },
    payload: {
        type: DataTypes.JSONB, // The actual data to be synchronized
        allowNull: false,
        comment: 'JSON object containing the buffered data payload'
    },
    status: {
        type: DataTypes.ENUM('pending', 'processing', 'failed', 'completed'),
        defaultValue: 'pending',
        allowNull: false,
    },
    attemptCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
        comment: 'Number of times synchronization has been attempted'
    },
    lastAttemptAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Timestamp of the last synchronization attempt'
    },
    errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Last error message if synchronization failed'
    },
}, {
    timestamps: true, // createdAt for when buffered, updatedAt for when status/attempts change
    tableName: 'offline_buffer',
});

// Define association
OfflineBuffer.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(OfflineBuffer, { foreignKey: 'userId', as: 'offlineBufferItems' });

module.exports = OfflineBuffer;