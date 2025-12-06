
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database'); // Import the sequelize instance
const User = require('../../user/models/User'); // Assuming User model exists and is linked

const DiagnosticSession = sequelize.define('DiagnosticSession', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID, // Link to User ID
        allowNull: false,
        references: {
            model: User, // This is a Sequelize reference
            key: 'id',
        }
    },
    symptoms: {
        type: DataTypes.JSONB, // Store as JSON array of strings or objects
        allowNull: false,
        defaultValue: [],
        comment: 'Array of symptoms provided during the session'
    },
    diagnosisResult: {
        type: DataTypes.JSONB, // Store the AI's diagnosis prediction
        allowNull: true,
        comment: 'JSON object containing the AI diagnosis result'
    },
    status: {
        type: DataTypes.STRING, // e.g., 'active', 'in-progress', 'completed', 'cancelled'
        allowNull: false,
        defaultValue: 'active',
    },
    startTime: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    endTime: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    feedback: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'User feedback on the diagnosis'
    },
    rating: {
        type: DataTypes.INTEGER, // e.g., 1-5
        allowNull: true,
        validate: {
            min: 1,
            max: 5
        }
    },
    // Potentially other fields like attachedImages, consultationNotes, etc.
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
    tableName: 'diagnostic_sessions',
});

// Define association
DiagnosticSession.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(DiagnosticSession, { foreignKey: 'userId', as: 'diagnosticSessions' });


module.exports = DiagnosticSession;