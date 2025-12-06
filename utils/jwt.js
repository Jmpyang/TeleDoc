
const jsonwebtoken = require('jsonwebtoken');
const logger = require('./logger');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey'; // Must be a strong, secret key
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d'; // e.g., '1h', '7d'

/**
 * Signs a new JWT token.
 * @param {object} payload - The data to encode into the token (e.g., userId, role).
 * @returns {string} The signed JWT token.
 */
exports.signToken = (payload) => {
    try {
        const token = jsonwebtoken.sign(payload, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });
        logger.debug(`JWT signed for payload: ${JSON.stringify(payload)}`);
        return token;
    } catch (error) {
        logger.error(`Error signing JWT: ${error.message}`);
        throw new Error('Failed to sign JWT token.');
    }
};

/**
 * Verifies a JWT token.
 * @param {string} token - The JWT token to verify.
 * @returns {object|null} The decoded payload if valid, null otherwise.
 */
exports.verifyToken = (token) => {
    try {
        const decoded = jsonwebtoken.verify(token, JWT_SECRET);
        logger.debug(`JWT verified, payload: ${JSON.stringify(decoded)}`);
        return decoded;
    } catch (error) {
        logger.warn(`JWT verification failed: ${error.message}`);
        return null; // Token is invalid or expired
    }
};