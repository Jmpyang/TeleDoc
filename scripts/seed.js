
const { sequelize } = require('../config/database');
const User = require('../user/models/User');
const Doctor = require('../doctor/models/Doctor'); // Assuming Doctor model exists
const Facility = require('../shared/models/Facility'); // Assuming Facility model exists
const bcrypt = require('bcryptjs'); // For hashing passwords
const logger = require('../utils/logger');

const saltRounds = 10;

async function runSeed() {
    logger.info('Starting database seeding...');
    try {
        // Ensure database is synchronized before seeding
        await sequelize.authenticate();
        await sequelize.sync({ alter: true }); // Or { force: true } if you want to wipe and re-seed
        logger.info('Database synchronized and ready for seeding.');

        // --- Clear existing data (optional, useful for clean re-seeding) ---
        // await User.destroy({ truncate: true, cascade: true });
        // await Doctor.destroy({ truncate: true, cascade: true });
        // await Facility.destroy({ truncate: true, cascade: true });
        // logger.info('Cleared existing data from User, Doctor, Facility tables.');

        // --- Seed Users ---
        const hashedPassword = await bcrypt.hash('Admin@123', saltRounds);
        const users = await User.bulkCreate([
            {
                username: 'superadmin',
                email: 'superadmin@rmds.com',
                password: hashedPassword,
                role: 'admin',
                firstName: 'Super',
                lastName: 'Admin'
            },
            {
                username: 'testuser',
                email: 'user@example.com',
                password: await bcrypt.hash('User@123', saltRounds),
                role: 'user',
                firstName: 'Test',
                lastName: 'User'
            }
        ], { ignoreDuplicates: true }); // Prevents errors if entries already exist
        logger.info(`Seeded ${users.length} users.`);

        // --- Seed Doctors (example) ---
        const doctors = await Doctor.bulkCreate([
            {
                userId: users[0].id, // Link to superadmin user if appropriate, or create separate doctor users
                // In a real app, doctor would have its own user account linked
                // Example: Create a user for the doctor first, then link
                name: 'Dr. Jane Doe',
                specialization: 'General Practice',
                email: 'jane.doe@example.com',
                licenseNumber: 'MD12345',
                phoneNumber: '0712345678'
            },
            {
                // ... more doctor data
            }
        ], { ignoreDuplicates: true });
        logger.info(`Seeded ${doctors.length} doctors.`);


        // --- Seed Facilities (example) ---
        const facilities = await Facility.bulkCreate([
            {
                name: 'City General Hospital',
                address: '123 Main St, Nairobi',
                phoneNumber: '020-111222',
                type: 'hospital',
                latitude: -1.286389, // Example coordinates for Nairobi
                longitude: 36.817223
            },
            {
                name: 'Community Clinic',
                address: '45 Elm Rd, Mombasa',
                phoneNumber: '041-987654',
                type: 'clinic',
                latitude: -4.043740, // Example coordinates for Mombasa
                longitude: 39.668206
            }
        ], { ignoreDuplicates: true });
        logger.info(`Seeded ${facilities.length} facilities.`);


        logger.info('Database seeding completed successfully.');

    } catch (error) {
        logger.error(`Database seeding failed: ${error.message}`, error);
        process.exit(1);
    } finally {
        // It's good practice to close the database connection after a script finishes
        // await sequelize.close();
        logger.info('Database seeding script finished.');
    }
}

// Execute the seeding function
runSeed();