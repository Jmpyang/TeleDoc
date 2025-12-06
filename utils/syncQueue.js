
const logger = require('./logger');
const OfflineBuffer = require('../shared/models/OfflineBuffer'); // Your model for buffered offline data

let processingQueue = false;

const processQueue = async () => {
    if (processingQueue) {
        return; // Already processing
    }
    processingQueue = true;
    logger.info('Starting to process sync queue...');

    try {
        // Fetch oldest items from the offline buffer
        const bufferedItems = await OfflineBuffer.findAll({
            order: [['createdAt', 'ASC']],
            limit: 10 // Process in batches
        });

        if (bufferedItems.length === 0) {
            logger.info('Sync queue is empty.');
            processingQueue = false;
            return;
        }

        for (const item of bufferedItems) {
            try {
                // Here, you would implement the logic to re-attempt the API call
                // represented by the buffered item.
                // This might involve re-calling a service method based on item.type and item.payload

                logger.info(`Processing buffered item (ID: ${item.id}, Type: ${item.dataType})`);

                // Example: Based on dataType, call a service
                if (item.dataType === 'appointment_creation') {
                    // await appointmentService.createAppointment(item.payload);
                    logger.debug(`Simulating creation of appointment from buffer for item ${item.id}`);
                } else if (item.dataType === 'diagnosis_update') {
                    // await diagnosisService.updateSession(item.payload.sessionId, item.payload.data);
                    logger.debug(`Simulating update of diagnosis from buffer for item ${item.id}`);
                }
                // ... handle other data types

                await item.destroy(); // Remove successfully processed item
                logger.info(`Buffered item ${item.id} processed and removed.`);

            } catch (itemError) {
                logger.error(`Failed to process buffered item ${item.id}: ${itemError.message}`);
                // You might want to update the item with an error count
                // or move it to a 'failed' state instead of deleting
            }
        }
    } catch (queueError) {
        logger.error(`Error processing sync queue: ${queueError.message}`);
    } finally {
        processingQueue = false;
        // If there are more items, schedule next processing cycle
        if (bufferedItems.length > 0) {
            setTimeout(processQueue, 5000); // Wait 5 seconds before checking again
        }
    }
};

/**
 * Adds an item to the offline synchronization queue.
 * @param {string} dataType - The type of data being buffered (e.g., 'appointment_creation').
 * @param {object} payload - The data to be synchronized later.
 * @param {string} userId - The user associated with the data.
 */
exports.addToSyncQueue = async (dataType, payload, userId) => {
    try {
        const newItem = await OfflineBuffer.create({
            dataType,
            payload,
            userId,
            status: 'pending'
        });
        logger.info(`Added item to sync queue: ${dataType} for user ${userId}, ID: ${newItem.id}`);
        // Optionally, trigger queue processing immediately
        processQueue();
        return newItem;
    } catch (error) {
        logger.error(`Error adding to sync queue: ${error.message}`);
        throw new Error('Failed to add item to sync queue.');
    }
};

/**
 * Starts the periodic processing of the sync queue.
 */
exports.startSyncQueueProcessing = () => {
    // Process immediately, then every X minutes/hours
    processQueue();
    // Schedule periodic processing, e.g., every 5 minutes
    // setInterval(processQueue, 5 * 60 * 1000);
    logger.info('Sync queue processing initialized.');
};