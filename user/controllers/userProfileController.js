const userService = require('../services/userService');
const { updateProfileSchema } = require('../validators/userSchema');
const logger = require('../../utils/logger');

/**
 * Get the authenticated user's profile.
 * @route GET /api/users/profile
 * @access Private (requires authentication)
 */
exports.getProfile = async (req, res, next) => {
    try {
        // req.user is set by the auth middleware based on the JWT
        const user = await userService.getUserProfile(req.user.id);
        res.status(200).json(user);
    } catch (error) {
        logger.error(`Error fetching user profile for user ${req.user.id}: ${error.message}`);
        if (error.message.includes('User not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};

/**
 * Update the authenticated user's profile.
 * @route PUT /api/users/profile
 * @access Private (requires authentication)
 */
exports.updateProfile = async (req, res, next) => {
    try {
        const { error, value } = updateProfileSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const updatedUser = await userService.updateUserProfile(req.user.id, value);
        res.status(200).json({
            message: 'Profile updated successfully.',
            user: updatedUser
        });
    } catch (error) {
        logger.error(`Error updating user profile for user ${req.user.id}: ${error.message}`);
        if (error.message.includes('User not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};