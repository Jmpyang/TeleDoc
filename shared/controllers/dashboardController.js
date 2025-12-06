
const dashboardService = require('../services/dashboardService');
const dashboardValidator = require('../validators/dashboardValidator');
const { formatResponse } = require('../../utils/responseFormatter');
const logger = require('../../utils/logger');
const { AppError } = require('../../utils/appError');

const dashboardController = {
    /**
     * Get a comprehensive dashboard summary based on the authenticated user's role.
     * GET /api/shared/dashboard
     * (Previously /api/dashboard/:userId - changing to general /dashboard for current user)
     */
    async getDashboardSummary(req, res, next) {
        try {
            // Validate any query parameters (if added to schema later, e.g., date range)
            const { error } = dashboardValidator.getDashboardSummarySchema.validate(req.query);
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }

            const userId = req.user.id;   // From JWT payload
            const userRole = req.user.role; // From JWT payload

            const summary = await dashboardService.getDashboardSummary(userId, userRole);
            res.status(200).json(formatResponse(summary, 'Dashboard summary retrieved successfully.'));
        } catch (error) {
            logger.error(`Error getting dashboard summary for user ${req.user.id} (${req.user.role}): ${error.message}`, error);
            next(error);
        }
    },
};

module.exports = dashboardController;