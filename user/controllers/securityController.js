const userService = require('../services/userService');
const { changePasswordSchema } = require('../validators/userSchema');
const logger = require('../../utils/logger');

/**
 * Change the authenticated user's password.
 * @route POST /api/users/change-password
 * @access Private (requires authentication)
 */
exports.changePassword = async (req, res, next) => {
    try {
        const { error, value } = changePasswordSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const { current_password, new_password } = value;
        await userService.changePassword(req.user.id, current_password, new_password);

        res.status(200).json({ message: 'Password changed successfully.' });
    } catch (error) {
        logger.error(`Error changing password for user ${req.user.id}: ${error.message}`);
        if (error.message.includes('User not found') || error.message.includes('Incorrect current password')) {
            return res.status(401).json({ message: error.message });
        }
        next(error);
    }
};