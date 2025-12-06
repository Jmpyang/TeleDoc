
const cron = require('node-cron');
const logger = require('../utils/logger');
const { exec } = require('child_process'); // For executing shell commands
const path = require('path');
const fs = require('fs/promises'); // For file system operations (e.g., creating dir)

const BACKUP_DIR = path.join(__dirname, '../backups'); // Ensure this directory exists
const BACKUP_PREFIX = 'rmds_pg_backup_';

const createBackup = async () => {
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const backupFileName = `${BACKUP_PREFIX}${timestamp}.sql`; // Or .dump for custom format
    const backupFilePath = path.join(BACKUP_DIR, backupFileName);

    try {
        await fs.mkdir(BACKUP_DIR, { recursive: true }); // Ensure backup directory exists

        // --- PostgreSQL Backup Command ---
        const pgDumpCommand = `PGPASSWORD=${process.env.DB_PASSWORD} pg_dump -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -Fp > ${backupFilePath}`;

        exec(pgDumpCommand, (error, stdout, stderr) => {
            if (error) {
                logger.error(`PostgreSQL backup failed: ${error.message}`);
                return;
            }
            if (stderr) {
                logger.warn(`PostgreSQL backup stderr (may contain warnings): ${stderr}`); 
            }
            logger.info(`PostgreSQL database backup created: ${backupFilePath}`);
        });

    } catch (error) {
        logger.error(`Error during PostgreSQL database backup: ${error.message}`, error);
    }
};

// Schedule the backup job
exports.startBackupJob = () => {
    // Schedule to run every day at 2:00 AM (Kenya Time, UTC+3)
    cron.schedule('0 2 * * *', () => {
        logger.info('Running daily PostgreSQL database backup job...');
        createBackup();
    }, {
        timezone: "Africa/Nairobi"
    });
    logger.info('Daily PostgreSQL backup job scheduled.');
};