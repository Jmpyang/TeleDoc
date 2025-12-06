
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); // Import the sequelize instance
const User = require('../../user/models/User'); // Assuming User model is defined

const SessionLog = sequelize.define('SessionLog', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID, // Optional: Link to User ID if logging user sessions
        allowNull: true, // Can be null for system-level logs
        references: {
            model: User,
            key: 'id',
        }
    },
    eventType: {
        type: DataTypes.STRING, // e.g., 'login', 'logout', 'app_start', 'api_call', 'error'
        allowNull: false,
    },
    details: {
        type: DataTypes.JSONB, // Store additional event details as JSON
        allowNull: true,
        comment: 'JSON object containing specific details of the event'
    },
    ipAddress: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    // Could add: sessionId (for tracking a single continuous user session across multiple logs)
}, {
    timestamps: true, // Uses createdAt for timestamp, no updatedAt needed for logs typically
    tableName: 'session_logs',
});

// Define association
SessionLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(SessionLog, { foreignKey: 'userId', as: 'sessionLogs' });


module.exports = SessionLog;