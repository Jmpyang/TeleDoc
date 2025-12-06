
const diagnosisService = require('../services/diagnosisService');
const aiService = require('../services/aiService');
const logger = require('../../utils/logger');
const { formatResponse } = require('../../utils/helpers');

exports.startDiagnosticSession = async (req, res, next) => {
    try {
        const { userId, initialSymptoms } = req.body; // userId should ideally come from auth token
        const session = await diagnosisService.startSession(userId, initialSymptoms);
        res.status(201).json(formatResponse(true, 'Diagnostic session started', session));
    } catch (error) {
        logger.error(`Error starting diagnostic session: ${error.message}`);
        next(error);
    }
};

exports.getDiagnosisPrediction = async (req, res, next) => {
    try {
        const sessionId = req.params.sessionId;
        const { currentSymptoms, additionalInfo } = req.body;

        // Fetch current session state from DB if necessary
        const session = await diagnosisService.getDiagnosticSession(sessionId);
        if (!session) {
            return res.status(404).json(formatResponse(false, 'Diagnostic session not found.'));
        }

        // Combine existing session data with new symptoms
        const symptomsForAI = [...(session.symptoms || []), ...currentSymptoms];

        const prediction = await aiService.getDiagnosisPrediction(symptomsForAI, additionalInfo);
        await diagnosisService.updateSession(sessionId, {
            symptoms: symptomsForAI,
            diagnosisResult: prediction,
            status: 'in-progress' // Or 'completed' if this is the final step
        });

        res.status(200).json(formatResponse(true, 'Diagnosis prediction generated', prediction));
    } catch (error) {
        logger.error(`Error getting diagnosis prediction for session ${req.params.sessionId}: ${error.message}`);
        next(error);
    }
};

exports.submitDiagnosisFeedback = async (req, res, next) => {
    try {
        const sessionId = req.params.sessionId;
        const { feedback, rating } = req.body;
        const updatedSession = await diagnosisService.submitFeedback(sessionId, feedback, rating);
        if (!updatedSession) {
            return res.status(404).json(formatResponse(false, 'Diagnostic session not found.'));
        }
        res.status(200).json(formatResponse(true, 'Diagnosis feedback submitted', updatedSession));
    } catch (error) {
        logger.error(`Error submitting diagnosis feedback for session ${req.params.sessionId}: ${error.message}`);
        next(error);
    }
};

exports.getDiagnosisHistory = async (req, res, next) => {
    try {
        const userId = req.params.userId; // Or req.user.id
        const history = await diagnosisService.getHistoryByUserId(userId);
        res.status(200).json(formatResponse(true, 'Diagnosis history retrieved', history));
    } catch (error) {
        logger.error(`Error getting diagnosis history for user ${req.params.userId}: ${error.message}`);
        next(error);
    }
};

exports.getDiagnosticSessionDetails = async (req, res, next) => {
    try {
        const sessionId = req.params.sessionId;
        const session = await diagnosisService.getDiagnosticSession(sessionId);
        if (!session) {
            return res.status(404).json(formatResponse(false, 'Diagnostic session not found.'));
        }
        res.status(200).json(formatResponse(true, 'Diagnostic session details retrieved', session));
    } catch (error) {
        logger.error(`Error getting diagnostic session details for session ${req.params.sessionId}: ${error.message}`);
        next(error);
    }
};