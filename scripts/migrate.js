
const { sequelize } = require('../config/database');
const logger = require('../utils/logger');
// Import all your models here so Sequelize knows about them
const User = require('../user/models/User');
const Doctor = require('../doctor/models/Doctor');
const AdminDoctor = require('../adminDoctor/models/AdminDoctor');
const SuperAdmin = require('../admin/models/SuperAdmin');
const Appointment = require('../shared/models/Appointment'); // Example shared model
const Facility = require('../shared/models/Facility'); // Example shared model
const DiagnosticSession = require('../shared/models/DiagnosticSession'); // Example shared model
const Notification = require('../shared/models/Notification'); // Example shared model
const SessionLog = require('../shared/models/SessionLog'); // Example shared model
const OfflineBuffer = require('../shared/models/OfflineBuffer'); // Example shared model

async function runMigrations() {
    logger.info('Starting database migration...');
    try {
        // Authenticate the connection
        await sequelize.authenticate();
        logger.info('Database connection authenticated.');

        // Sync all models. This will create tables if they don't exist
        // and alter them if there are changes to the model definitions.
        // Use { alter: true } for development to apply changes non-destructively
        // Use { force: true } ONLY IN DEVELOPMENT to drop existing tables and re-create them
        await sequelize.sync({ alter: true }); // Use { alter: true } for safer development updates
        logger.info('All models synchronized successfully (tables created/updated).');

    } catch (error) {
        logger.error(`Database migration failed: ${error.message}`, error);
        process.exit(1); // Exit with a failure code
    } finally {
        // In a programmatic migration, you might want to close the connection if not needed by other scripts
        // await sequelize.close();
        logger.info('Database migration script finished.');
    }
}

// Execute the migration function
runMigrations();