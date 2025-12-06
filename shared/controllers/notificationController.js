
const notificationService = require('../services/notificationService');
const notificationValidator = require('../validators/notificationValidator');
const { formatResponse } = require('../../utils/responseFormatter');
const logger = require('../../utils/logger');
const { AppError } = require('../../utils/appError');

const notificationController = {
    /**
     * Get all notifications for the authenticated user.
     */
    async getUserNotifications(req, res, next) {
        try {
            const userId = req.user.id; // From JWT payload
            const unreadOnly = req.query.unreadOnly === 'true'; // Query param to filter

            const notifications = await notificationService.getUserNotifications(userId, unreadOnly);
            res.status(200).json(formatResponse(notifications, 'Notifications retrieved successfully.'));
        } catch (error) {
            logger.error(`Error getting user notifications for ${req.user.id}: ${error.message}`, error);
            next(error);
        }
    },

    /**
     * Mark a specific notification as read.
     */
    async markNotificationAsRead(req, res, next) {
        try {
            const { error } = notificationValidator.markAsReadSchema.validate(req.params);
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }

            const { id } = req.params; // Notification ID from URL
            const userId = req.user.id; // User ID from JWT payload

            await notificationService.markNotificationAsRead(id, userId);
            res.status(200).json(formatResponse(null, 'Notification marked as read.'));
        } catch (error) {
            logger.error(`Error marking notification ${req.params.id} as read for user ${req.user.id}: ${error.message}`, error);
            next(error);
        }
    },

    /**
     * Mark all unread notifications for the authenticated user as read.
     */
    async markAllNotificationsAsRead(req, res, next) {
        try {
            const userId = req.user.id; // User ID from JWT payload

            await notificationService.markAllNotificationsAsRead(userId);
            res.status(200).json(formatResponse(null, 'All notifications marked as read.'));
        } catch (error) {
            logger.error(`Error marking all notifications as read for user ${req.user.id}: ${error.message}`, error);
            next(error);
        }
    },

    /**
     * Create a notification (Internal/Admin use, not directly exposed to users typically).
     * This could be used by other services or admin panel to send notifications.
     */
    async createNotification(req, res, next) {
        try {
            // This endpoint might be secured for admin/internal use only
            const { error, value } = notificationValidator.createNotificationSchema.validate(req.body);
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }

            const newNotification = await notificationService.createNotification(value);
            res.status(201).json(formatResponse(newNotification, 'Notification created successfully.'));
        } catch (error) {
            logger.error(`Error creating notification: ${error.message}`, error);
            next(error);
        }
    }
};

module.exports = notificationController;