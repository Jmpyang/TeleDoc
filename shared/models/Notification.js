
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); // Import the sequelize instance
const User = require('../../user/models/User'); // Assuming User model is defined

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID, // Link to the recipient User ID
        allowNull: false,
        references: {
            model: User,
            key: 'id',
        }
    },
    type: {
        type: DataTypes.ENUM('appointment', 'diagnosis', 'alert', 'message', 'system'),
        allowNull: false,
        defaultValue: 'message',
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    link: {
        type: DataTypes.STRING, // Optional URL to click for more details
        allowNull: true,
    },
    // Could add: senderId (UUID, if from another user/doctor/admin), contextData (JSONB)
}, {
    timestamps: true,
    tableName: 'notifications',
});

// Define association
Notification.belongsTo(User, { foreignKey: 'userId', as: 'recipient' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

module.exports = Notification;