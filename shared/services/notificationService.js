
const Notification = require('../models/notification');
const { AppError } = require('../../utils/appError');
const logger = require('../../utils/logger');

const notificationService = {
    /**
     * Creates a new notification.
     * @param {Object} notificationData - Data for the new notification (userId, type, message, link)
     * @returns {Promise<Notification>} Created notification object.
     */
    async createNotification(notificationData) {
        try {
            const newNotification = await Notification.create(notificationData);
            return newNotification;
        } catch (error) {
            logger.error(`Error creating notification: ${error.message}`, error);
            throw new AppError('Could not create notification.', 500);
        }
    },

    /**
     * Fetches all notifications for a specific user.
     * @param {string} userId - ID of the user.
     * @param {boolean} [unreadOnly=false] - Whether to fetch only unread notifications.
     * @returns {Promise<Notification[]>} Array of notification objects.
     */
    async getUserNotifications(userId, unreadOnly = false) {
        try {
            const whereClause = { userId: userId };
            if (unreadOnly) {
                whereClause.isRead = false;
            }

            const notifications = await Notification.findAll({
                where: whereClause,
                order: [['createdAt', 'DESC']] // Latest first
            });
            return notifications;
        } catch (error) {
            logger.error(`Error fetching notifications for user ${userId}: ${error.message}`, error);
            throw new AppError('Could not retrieve notifications.', 500);
        }
    },

    /**
     * Marks a specific notification as read.
     * @param {string} notificationId - ID of the notification.
     * @param {string} userId - ID of the user to ensure ownership.
     * @returns {Promise<boolean>} True if updated, false if not found/owned.
     */
    async markNotificationAsRead(notificationId, userId) {
        try {
            const [updatedRows] = await Notification.update(
                { isRead: true },
                {
                    where: { id: notificationId, userId: userId }
                }
            );
            if (updatedRows === 0) {
                throw new AppError('Notification not found or not owned by user.', 404);
            }
            return true;
        } catch (error) {
            logger.error(`Error marking notification ${notificationId} as read for user ${userId}: ${error.message}`, error);
            if (error instanceof AppError) throw error;
            throw new AppError('Could not mark notification as read.', 500);
        }
    },

    /**
     * Marks all unread notifications for a user as read.
     * @param {string} userId - ID of the user.
     * @returns {Promise<boolean>} True if successful.
     */
    async markAllNotificationsAsRead(userId) {
        try {
            await Notification.update(
                { isRead: true },
                {
                    where: { userId: userId, isRead: false }
                }
            );
            return true;
        } catch (error) {
            logger.error(`Error marking all notifications as read for user ${userId}: ${error.message}`, error);
            throw new AppError('Could not mark all notifications as read.', 500);
        }
    }
};

module.exports = notificationService;