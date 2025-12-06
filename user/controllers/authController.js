const userService = require('../services/userService');
const { registerSchema, loginSchema, requestPasswordResetSchema, resetPasswordSchema, verifyEmailSchema } = require('../validators/userSchema');
const logger = require('../../utils/logger'); // Your logger utility

/**
 * Register a new user.
 * @route POST /api/users/register
 */
exports.register = async (req, res, next) => {
    try {
        const { error, value } = registerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const newUser = await userService.registerUser(value);
        // Exclude sensitive data from response
        const { password_hash, ...userWithoutHash } = newUser;
        res.status(201).json({
            message: 'User registered successfully. Please verify your email.',
            user: userWithoutHash
        });
    } catch (error) {
        logger.error(`Error during user registration: ${error.message}`);
        if (error.message.includes('User with this email already exists')) {
            return res.status(409).json({ message: error.message });
        }
        next(error); // Pass error to global error handler
    }
};

/**
 * Login a user.
 * @route POST /api/users/login
 */
exports.login = async (req, res, next) => {
    try {
        const { error, value } = loginSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const { email, password } = value;
        const { token, user } = await userService.loginUser(email, password);

        res.status(200).json({
            message: 'Login successful.',
            token,
            user
        });
    } catch (error) {
        logger.error(`Error during user login: ${error.message}`);
        if (error.message.includes('Invalid credentials') || error.message.includes('Email not verified') || error.message.includes('account is inactive')) {
            return res.status(401).json({ message: error.message });
        }
        next(error);
    }
};

/**
 * Logout a user (server-side token invalidation - requires Redis/DB token store).
 * @route POST /api/users/logout
 * @access Private
 */
exports.logout = async (req, res, next) => {
    try {
        // Assuming your JWT utility or Redis handles token blacklisting/invalidation
        // For stateless JWTs, logout is often handled client-side by deleting the token.
        // If you're using Redis for session management, you'd invalidate the token here:
        // await redisClient.del(`user:${req.user.id}:token`);
        logger.info(`User ${req.user.id} logged out.`);
        res.status(200).json({ message: 'Logged out successfully.' });
    } catch (error) {
        logger.error(`Error during user logout: ${error.message}`);
        next(error);
    }
};

/**
 * Request password reset (send email with token).
 * @route POST /api/users/request-password-reset
 */
exports.requestPasswordReset = async (req, res, next) => {
    try {
        const { error, value } = requestPasswordResetSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        await userService.requestPasswordReset(value.email);
        res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    } catch (error) {
        logger.error(`Error requesting password reset: ${error.message}`);
        next(error);
    }
};

/**
 * Reset password using a token.
 * @route POST /api/users/reset-password
 */
exports.resetPassword = async (req, res, next) => {
    try {
        const { error, value } = resetPasswordSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        await userService.resetPassword(value.token, value.new_password);
        res.status(200).json({ message: 'Password has been reset successfully.' });
    } catch (error) {
        logger.error(`Error resetting password: ${error.message}`);
        if (error.message.includes('Invalid or expired token')) {
            return res.status(400).json({ message: error.message });
        }
        next(error);
    }
};

/**
 * Verify user email.
 * @route GET /api/users/verify-email/:token
 */
exports.verifyEmail = async (req, res, next) => {
    try {
        const { error, value } = verifyEmailSchema.validate(req.params); // Validate token from params
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        await userService.verifyEmail(value.token);
        res.status(200).json({ message: 'Email verified successfully. You can now log in.' });
    } catch (error) {
        logger.error(`Error verifying email: ${error.message}`);
        if (error.message.includes('Invalid or expired token') || error.message.includes('already verified')) {
            return res.status(400).json({ message: error.message });
        }
        next(error);
    }
};