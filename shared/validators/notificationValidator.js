
const Joi = require('joi');

const notificationValidator = {
    // Schema for marking a notification as read (ID is from params, userId from auth)
    markAsReadSchema: Joi.object({
        id: Joi.string().guid({ version: 'uuidv4' }).required(), // UUID validation
    }),

    // Schema for creating a notification (often done by backend/admin, not direct user input)
    // Included for completeness if there's an internal endpoint for this
    createNotificationSchema: Joi.object({
        userId: Joi.string().guid({ version: 'uuidv4' }).required(),
        type: Joi.string().valid('appointment', 'diagnosis', 'alert', 'message', 'system').required(),
        message: Joi.string().min(1).max(500).required(),
        link: Joi.string().uri().optional().allow(null, ''),
    }),
};

module.exports = notificationValidator;