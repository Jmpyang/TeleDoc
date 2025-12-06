const userService = require('../services/userService');
const { onboardingSchema } = require('../validators/userSchema');
const logger = require('../../utils/logger');

/**
 * Complete initial user onboarding.
 * @route POST /api/users/onboard
 * @access Private (requires authentication)
 */
exports.completeOnboarding = async (req, res, next) => {
    try {
        const { error, value } = onboardingSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const updatedUser = await userService.completeOnboarding(req.user.id, value);
        res.status(200).json({
            message: 'Onboarding completed successfully.',
            user: updatedUser
        });
    } catch (error) {
        logger.error(`Error completing onboarding for user ${req.user.id}: ${error.message}`);
        if (error.message.includes('User not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};

/**
 * Get onboarding status (optional).
 * @route GET /api/users/onboard/status
 * @access Private
 */
exports.getOnboardingStatus = async (req, res, next) => {
    try {
        const user = await userService.getUserProfile(req.user.id);
        // Assuming your User model/service would have a flag like 'onboarding_completed'
        // For now, this is a placeholder. You'd fetch the actual status from the user object.
        const onboardingCompleted = user && user.onboarding_completed !== undefined ? user.onboarding_completed : false;

        res.status(200).json({
            onboarding_completed: onboardingCompleted,
            message: onboardingCompleted ? 'User onboarding complete.' : 'User onboarding pending.'
        });
    } catch (error) {
        logger.error(`Error getting onboarding status for user ${req.user.id}: ${error.message}`);
        next(error);
    }
};