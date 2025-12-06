
const { formatResponse } = require('../utils/helpers');

exports.roleCheck = (allowedRoles) => {
    return (req, res, next) => {
        // req.user should be set by the authenticateJWT middleware
        if (!req.user || !req.user.role) {
            return res.status(403).json(formatResponse(false, 'Access denied. User role not found.'));
        }

        if (allowedRoles.includes(req.user.role)) {
            next(); // User has the required role, proceed
        } else {
            res.status(403).json(formatResponse(false, `Access denied. Requires one of: ${allowedRoles.join(', ')} roles.`));
        }
    };
};