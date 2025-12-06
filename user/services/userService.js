const bcrypt = require('bcryptjs');
const jwt = require('../../utils/jwt'); // Your JWT utility
const User = require('../models/User');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../../utils/email'); // Your email utility
const logger = require('../../utils/logger'); // Your logger utility
const redisClient = require('../../config/redis'); // Your Redis client

const PASSWORD_SALT_ROUNDS = 10;

class UserService {
    /**
     * Registers a new user.
     * @param {object} userData - User registration data.
     * @returns {Promise<User>} - The created user object.
     */
    async registerUser(userData) {
        const { email, password, username, ...rest } = userData;

        // 1. Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            throw new Error('User with this email already exists.');
        }

        // 2. Hash password
        const password_hash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

        // 3. Create user in database
        const newUser = await User.create({
            username,
            email,
            password_hash,
            role: 'user', // Default role for new registrations
            is_verified: false, // User needs to verify email
            is_active: true,
            ...rest
        });

        // 4. Generate email verification token and send email (async)
        const verificationToken = jwt.generateVerificationToken(newUser.id);
        // await sendVerificationEmail(newUser.email, verificationToken); // Implement this in utils/email.js
        logger.info(`Verification email sent to ${newUser.email} with token: ${verificationToken}`); // Placeholder

        return newUser;
    }

    /**
     * Authenticates a user and generates a JWT.
     * @param {string} email - User's email.
     * @param {string} password - User's password.
     * @returns {Promise<{token: string, user: User}>} - JWT and user object.
     */
    async loginUser(email, password) {
        // 1. Find user by email
        const user = await User.findByEmail(email);
        if (!user || !user.is_active) {
            throw new Error('Invalid credentials or account is inactive.');
        }

        // 2. Compare passwords
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new Error('Invalid credentials.');
        }

        // 3. Check if email is verified
        if (!user.is_verified) {
            throw new Error('Email not verified. Please check your inbox.');
        }

        // 4. Generate JWT
        const token = jwt.generateToken({ id: user.id, email: user.email, role: user.role });

        // 5. Store token in Redis for session management (optional, for logout/revocation)
        // await redisClient.set(`user:${user.id}:token`, token, 'EX', jwt.getExpirationTime());
        logger.info(`User ${user.id} logged in. Token generated.`); // Placeholder

        // Exclude sensitive data from the returned user object
        const { password_hash, ...userWithoutHash } = user;
        return { token, user: userWithoutHash };
    }

    /**
     * Verifies a user's email.
     * @param {string} token - Email verification token.
     * @returns {Promise<boolean>} - True if verification successful.
     */
    async verifyEmail(token) {
        const decoded = jwt.verifyToken(token, process.env.JWT_EMAIL_SECRET); // Use a separate secret for email tokens
        if (!decoded || !decoded.id) {
            throw new Error('Invalid or expired verification token.');
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            throw new Error('User not found.');
        }

        if (user.is_verified) {
            throw new Error('Email already verified.');
        }

        user.is_verified = true;
        await user.save();
        logger.info(`User ${user.id} email verified.`);
        return true;
    }

    /**
     * Gets a user's profile by ID.
     * @param {string} userId - ID of the user.
     * @returns {Promise<User>} - The user object.
     */
    async getUserProfile(userId) {
        // Try to fetch from cache first
        // const cachedUser = await redisClient.get(`user:${userId}:profile`);
        // if (cachedUser) {
        //     return JSON.parse(cachedUser);
        // }

        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found.');
        }

        // Cache the user profile
        // await redisClient.set(`user:${userId}:profile`, JSON.stringify(user), 'EX', 3600); // Cache for 1 hour

        const { password_hash, ...userWithoutHash } = user;
        return userWithoutHash;
    }

    /**
     * Updates a user's profile.
     * @param {string} userId - ID of the user to update.
     * @param {object} updateData - Data to update.
     * @returns {Promise<User>} - The updated user object.
     */
    async updateUserProfile(userId, updateData) {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found.');
        }

        // Apply updates
        Object.assign(user, updateData);
        user.updated_at = new Date(); // Update timestamp

        await user.save();

        // Invalidate cache for this user
        // await redisClient.del(`user:${userId}:profile`);

        const { password_hash, ...userWithoutHash } = user;
        return userWithoutHash;
    }

    /**
     * Changes a user's password.
     * @param {string} userId - ID of the user.
     * @param {string} currentPassword - Current password.
     * @param {string} newPassword - New password.
     * @returns {Promise<boolean>} - True if password changed successfully.
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found.');
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
        if (!isMatch) {
            throw new Error('Incorrect current password.');
        }

        user.password_hash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
        await user.save();

        // Invalidate any active sessions (optional, by clearing token in Redis)
        // await redisClient.del(`user:${userId}:token`);

        logger.info(`User ${userId} password changed.`);
        return true;
    }

    /**
     * Requests a password reset. Sends a reset email with a token.
     * @param {string} email - User's email.
     * @returns {Promise<boolean>} - True if reset email sent successfully.
     */
    async requestPasswordReset(email) {
        const user = await User.findByEmail(email);
        if (!user) {
            // Do not reveal if email exists for security reasons
            logger.warn(`Password reset requested for non-existent email: ${email}`);
            return true; // Still return true to avoid user enumeration
        }

        const resetToken = jwt.generatePasswordResetToken(user.id);
        // await sendPasswordResetEmail(user.email, resetToken); // Implement this in utils/email.js
        logger.info(`Password reset email sent to ${user.email} with token: ${resetToken}`); // Placeholder
        return true;
    }

    /**
     * Resets a user's password using a token.
     * @param {string} token - Password reset token.
     * @param {string} newPassword - New password.
     * @returns {Promise<boolean>} - True if password reset successful.
     */
    async resetPassword(token, newPassword) {
        const decoded = jwt.verifyToken(token, process.env.JWT_RESET_SECRET); // Use separate secret
        if (!decoded || !decoded.id) {
            throw new Error('Invalid or expired password reset token.');
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            throw new Error('User not found.');
        }

        user.password_hash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
        await user.save();

        // Invalidate the reset token (optional, by marking it used or short expiry)
        // Invalidate any active sessions
        // await redisClient.del(`user:${user.id}:token`);

        logger.info(`User ${user.id} password reset successfully.`);
        return true;
    }

    /**
     * Handles initial user onboarding steps.
     * @param {string} userId - ID of the user.
     * @param {object} onboardingData - Data for onboarding.
     * @returns {Promise<User>} - Updated user object.
     */
    async completeOnboarding(userId, onboardingData) {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found.');
        }

        // Apply onboarding specific updates
        // user.preferred_language = onboardingData.preferred_language || user.preferred_language;
        // user.initial_health_notes = onboardingData.initial_health_notes || user.initial_health_notes;
        // user.onboarding_completed = true; // A flag to mark onboarding completion

        Object.assign(user, onboardingData); // Merges provided onboarding data
        user.updated_at = new Date();

        await user.save();
        logger.info(`User ${userId} completed onboarding.`);
        const { password_hash, ...userWithoutHash } = user;
        return userWithoutHash;
    }
}

module.exports = new UserService();