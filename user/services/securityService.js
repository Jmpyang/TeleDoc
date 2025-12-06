const bcrypt = require('bcryptjs');
const jwt = require('../../utils/jwt'); // Your JWT utility
const User = require('../models/User');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../../utils/email'); // Your email utility
const logger = require('../../utils/logger'); // Your logger utility
const redisClient = require('../../config/redis'); // Your Redis client (for session invalidation/token management)

const PASSWORD_SALT_ROUNDS = 10;

class SecurityService {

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
            // Do not reveal if email exists for security reasons (user enumeration prevention)
            logger.warn(`Password reset requested for non-existent email: ${email}`);
            return true; // Still return true to avoid user enumeration
        }

        const resetToken = jwt.generatePasswordResetToken(user.id);
        await sendPasswordResetEmail(user.email, resetToken); // Assuming this is implemented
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
        const decoded = jwt.verifyToken(token, process.env.JWT_RESET_SECRET); // Use separate secret for reset tokens
        if (!decoded || !decoded.id) {
            throw new Error('Invalid or expired password reset token.');
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            throw new Error('User not found.');
        }

        user.password_hash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
        await user.save();

        // Invalidate the reset token (e.g., mark as used in DB, or rely on short expiry)
        // Invalidate any active sessions for the user (optional, forced logout)
        // await redisClient.del(`user:${user.id}:token`);
        logger.info(`User ${user.id} password reset successfully.`);
        return true;
    }

    // You could add more security features here:
    // async generateMfaSecret(userId) { ... }
    // async verifyMfaCode(userId, code) { ... }
    // async deactivateAccount(userId) { ... }
    // async logFailedLoginAttempt(email, ipAddress) { ... }
    // async checkAccountLockout(email) { ... }
}

module.exports = new SecurityService();