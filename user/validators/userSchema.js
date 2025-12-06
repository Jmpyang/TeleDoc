const Joi = require('joi');

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const registerSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().pattern(passwordPattern).required().messages({
        'string.pattern.base': 'Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character.'
    }),
    first_name: Joi.string().max(50).required(),
    last_name: Joi.string().max(50).required(),
    date_of_birth: Joi.date().iso().less('now').messages({
        'date.format': 'Date of birth must be in ISO format (YYYY-MM-DD).'
    }),
    gender: Joi.string().valid('Male', 'Female', 'Other').optional(),
    phone_number: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional().messages({
        'string.pattern.base': 'Phone number must be in E.164 format (e.g., +254712345678).'
    }),
    address: Joi.string().max(255).optional(),
    profile_picture_url: Joi.string().uri().optional() // Assuming URL for image
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

const updateProfileSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).optional(),
    first_name: Joi.string().max(50).optional(),
    last_name: Joi.string().max(50).optional(),
    date_of_birth: Joi.date().iso().less('now').messages({
        'date.format': 'Date of birth must be in ISO format (YYYY-MM-DD).'
    }).optional(),
    gender: Joi.string().valid('Male', 'Female', 'Other').optional(),
    phone_number: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional().messages({
        'string.pattern.base': 'Phone number must be in E.164 format (e.g., +254712345678).'
    }),
    address: Joi.string().max(255).optional(),
    profile_picture_url: Joi.string().uri().optional()
});

const changePasswordSchema = Joi.object({
    current_password: Joi.string().required(),
    new_password: Joi.string().pattern(passwordPattern).required().messages({
        'string.pattern.base': 'New password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character.'
    }),
    confirm_new_password: Joi.string().valid(Joi.ref('new_password')).required().messages({
        'any.only': 'New password and confirm new password do not match.'
    })
});

const requestPasswordResetSchema = Joi.object({
    email: Joi.string().email().required()
});

const resetPasswordSchema = Joi.object({
    token: Joi.string().required(), // Token sent to user (e.g., via email)
    new_password: Joi.string().pattern(passwordPattern).required().messages({
        'string.pattern.base': 'New password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character.'
    }),
    confirm_new_password: Joi.string().valid(Joi.ref('new_password')).required().messages({
        'any.only': 'New password and confirm new password do not match.'
    })
});

const verifyEmailSchema = Joi.object({
    token: Joi.string().required()
});

const onboardingSchema = Joi.object({
    // Define fields for initial onboarding setup if different from registration
    // e.g., preferred language, timezone, initial health conditions, etc.
    preferred_language: Joi.string().optional(),
    initial_health_notes: Joi.string().max(1000).optional()
});


module.exports = {
    registerSchema,
    loginSchema,
    updateProfileSchema,
    changePasswordSchema,
    requestPasswordResetSchema,
    resetPasswordSchema,
    verifyEmailSchema,
    onboardingSchema
};