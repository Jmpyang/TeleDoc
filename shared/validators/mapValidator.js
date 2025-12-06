
const Joi = require('joi');

const mapValidator = {
    
    getFacilityByIdSchema: Joi.object({
        id: Joi.string().guid({ version: 'uuidv4' }).required(), // UUID validation
    }),

    // Schema for fetching facilities nearby
    getNearbyFacilitiesSchema: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
        radiusKm: Joi.number().min(0.1).max(100).default(10).optional(), // Default 10km radius
    }),
};

module.exports = mapValidator;