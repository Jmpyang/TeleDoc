
const cron = require('node-cron');
const logger = require('../utils/logger');
const { Op } = require('sequelize'); // For Sequelize operators
const SessionLog = require('../shared/models/SessionLog'); // Assuming a SessionLog model
const Notification = require('../shared/models/Notification'); // Assuming a Notification model

const cleanupOldData = async () => {
    logger.info('Running cleanup job for old data...');
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30); // Data older than 30 days

        // Example 1: Delete old session logs
        const deletedSessionLogs = await SessionLog.destroy({
            where: {
                createdAt: {
                    [Op.lt]: thirtyDaysAgo // Less than 30 days ago
                }
            }
        });
        logger.info(`Deleted ${deletedSessionLogs} old session logs.`);

        // Example 2: Delete read notifications older than 90 days
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        const deletedNotifications = await Notification.destroy({
            where: {
                isRead: true,
                createdAt: {
                    [Op.lt]: ninetyDaysAgo
                }
            }
        });
        logger.info(`Deleted ${deletedNotifications} old read notifications.`);

        // Add more cleanup tasks here for other models as needed

    } catch (error) {
        logger.error(`Error during cleanup job: ${error.message}`);
    }
};

// Schedule the cleanup job
exports.startCleanupJob = () => {
    // Schedule to run every week on Sunday at 3:00 AM (Kenya Time)
    cron.schedule('0 3 * * 0', () => { // "0 3 * * 0" means "at 03:00 on Sunday"
        logger.info('Running weekly data cleanup job...');
        cleanupOldData();
    }, {
        timezone: "Africa/Nairobi"
    });
    logger.info('Weekly cleanup job scheduled.');
};