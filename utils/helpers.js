
const jwt = require('./jwt'); // Assuming your JWT utility is separate

/**
 * Formats API responses for consistency.
 * @param {boolean} success - True if the operation was successful, false otherwise.
 * @param {string} message - A descriptive message about the operation.
 * @param {object|array|null} data - The data payload, if any.
 * @param {array|null} errors - An array of error messages, if any.
 * @returns {object} The formatted response object.
 */
exports.formatResponse = (success, message, data = null, errors = null) => {
    return {
        success,
        message,
        data,
        errors,
        timestamp: new Date().toISOString()
    };
};

/**
 * Generates a standard JWT token.
 * @param {object} payload - The data to include in the token (e.g., user ID, role).
 * @returns {string} The generated JWT token.
 */
exports.generateAuthToken = (payload) => {
    return jwt.signToken(payload); // Delegates to the jwt utility
};

/**
 * Validates an email format using a simple regex.
 * @param {string} email - The email string to validate.
 * @returns {boolean} True if the email is valid, false otherwise.
 */
exports.isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Generates a random alphanumeric string for passwords, tokens, etc.
 * @param {number} length - The desired length of the string.
 * @returns {string} The generated random string.
 */
exports.generateRandomString = (length) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0987654321';
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
};

// Add other generic helper functions here