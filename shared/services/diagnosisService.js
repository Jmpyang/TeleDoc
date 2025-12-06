
// rmds-backend/shared/services/diagnosisService.js
const DiagnosticSession = require('../models/DiagnosticSession');
const logger = require('../../utils/logger');

exports.startSession = async (userId, initialSymptoms) => {
    try {
        const session = await DiagnosticSession.create({
            userId,
            status: 'active',
            symptoms: initialSymptoms,
            startTime: new Date()
        });
        logger.info(`Diagnostic session started for user ${userId}: ${session.id}`);
        return session;
    } catch (error) {
        logger.error(`Error starting diagnosis session: ${error.message}`);
        throw new Error('Failed to start diagnostic session.');
    }
};

exports.getDiagnosticSession = async (sessionId) => {
    try {
        const session = await DiagnosticSession.findByPk(sessionId);
        return session;
    } catch (error) {
        logger.error(`Error getting diagnostic session ${sessionId}: ${error.message}`);
        throw new Error('Failed to retrieve diagnostic session.');
    }
};

exports.updateSession = async (sessionId, updateData) => {
    try {
        const session = await DiagnosticSession.findByPk(sessionId);
        if (!session) {
            return null;
        }
        await session.update(updateData);
        logger.info(`Diagnostic session ${sessionId} updated.`);
        return session;
    } catch (error) {
        logger.error(`Error updating diagnostic session ${sessionId}: ${error.message}`);
        throw new Error('Failed to update diagnostic session.');
    }
};

exports.submitFeedback = async (sessionId, feedback, rating) => {
    try {
        const session = await DiagnosticSession.findByPk(sessionId);
        if (!session) {
            return null;
        }
        await session.update({
            feedback,
            rating,
            status: 'completed' // Mark as completed after feedback
        });
        logger.info(`Feedback submitted for session ${sessionId}`);
        return session;
    } catch (error) {
        logger.error(`Error submitting feedback for session ${sessionId}: ${error.message}`);
        throw new Error('Failed to submit feedback.');
    }
};

exports.getHistoryByUserId = async (userId) => {
    try {
        const history = await DiagnosticSession.findAll({
            where: { userId },
            order: [['startTime', 'DESC']]
        });
        return history;
    } catch (error) {
        logger.error(`Error getting diagnosis history for user ${userId}: ${error.message}`);
        throw new Error('Failed to retrieve diagnosis history.');
    }
};