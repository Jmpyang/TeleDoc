const express = require('express');
const router = express.Router();

// Import controllers
const authController = require('../controllers/authController');
const userProfileController = require('../controllers/userProfileController');
const securityController = require('../controllers/securityController');
const onboardingController = require('../controllers/onboardingController');

// Import middleware
const { authenticateJWT } = require('../../middleware/auth'); // Your authentication middleware
const { validate } = require('../../middleware/validateInput'); // Your input validation middleware (if you have a generic one)
const { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema, requestPasswordResetSchema, resetPasswordSchema, verifyEmailSchema, onboardingSchema } = require('../validators/userSchema');



// --- Public Routes (No Authentication Required) ---

// Auth Routes
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/request-password-reset', validate(requestPasswordResetSchema), authController.requestPasswordReset);
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);
router.get('/verify-email/:token', validate(verifyEmailSchema, 'params'), authController.verifyEmail); // Pass 'params' to validate if needed for URL params


// --- Protected Routes (Authentication Required) ---
router.use(authenticateJWT); // All routes below this will require a valid JWT

// Auth Routes (cont.)
router.post('/logout', authController.logout); // Server-side logout (if applicable)

// User Profile Routes
router.get('/profile', userProfileController.getProfile);
router.put('/profile', validate(updateProfileSchema), userProfileController.updateProfile);

// Security Routes
router.post('/change-password', validate(changePasswordSchema), securityController.changePassword);

// Onboarding Routes
router.post('/onboard', validate(onboardingSchema), onboardingController.completeOnboarding);
router.get('/onboard/status', onboardingController.getOnboardingStatus);


module.exports = router;