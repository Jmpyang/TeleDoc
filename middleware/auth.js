
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const { formatResponse } = require('../utils/helpers');

// For JWT secret key
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey'; // USE A STRONG SECRET IN .env

const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader) {
        const token = authHeader.split(' ')[1]; // Assuming format: "Bearer TOKEN"

        if (!token) {
            return res.status(401).json(formatResponse(false, 'No token provided.'));
        }

        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) {
                logger.warn(`JWT verification failed: ${err.message}`);
                // Handle specific JWT errors like TokenExpiredError, JsonWebTokenError
                if (err.name === 'TokenExpiredError') {
                    return res.status(401).json(formatResponse(false, 'Token expired.'));
                }
                return res.status(403).json(formatResponse(false, 'Invalid token.'));
            }
            // Attach the decoded user payload to the request object
            req.user = user;
            next(); // Proceed to the next middleware/route handler
        });
    } else {
        res.status(401).json(formatResponse(false, 'Authentication token required.'));
    }
};

// Export both as named export and as default
exports.authenticateJWT = authenticateJWT;
module.exports = authenticateJWT;