
const mapService = require('../services/mapService');
const mapValidator = require('../validators/mapValidator');
const { formatResponse } = require('../../utils/responseFormatter');
const logger = require('../../utils/logger');
const { AppError } = require('../../utils/appError');

const mapController = {
    /**
     * Get all medical facilities.
     */
    async getAllFacilities(req, res, next) {
        try {
            const facilities = await mapService.getAllFacilities();
            res.status(200).json(formatResponse(facilities, 'All facilities retrieved successfully.'));
        } catch (error) {
            logger.error(`Error getting all facilities: ${error.message}`, error);
            next(error);
        }
    },

    /**
     * Get a specific medical facility by ID.
     */
    async getFacilityById(req, res, next) {
        try {
            const { error } = mapValidator.getFacilityByIdSchema.validate(req.params);
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }

            const { id } = req.params;
            const facility = await mapService.getFacilityById(id);
            res.status(200).json(formatResponse(facility, 'Facility retrieved successfully.'));
        } catch (error) {
            logger.error(`Error getting facility ${req.params.id}: ${error.message}`, error);
            next(error);
        }
    },

    /**
     * Get facilities near a specific latitude and longitude.
     */
    async getNearbyFacilities(req, res, next) {
        try {
            const { error, value } = mapValidator.getNearbyFacilitiesSchema.validate(req.query); // Use req.query for lat/lon/radius
            if (error) {
                throw new AppError(error.details[0].message, 400);
            }

            const { latitude, longitude, radiusKm } = value; // Default radius is handled by validator

            const facilities = await mapService.getNearbyFacilities(latitude, longitude, radiusKm);
            res.status(200).json(formatResponse(facilities, 'Nearby facilities retrieved successfully.'));
        } catch (error) {
            logger.error(`Error getting nearby facilities: ${error.message}`, error);
            next(error);
        }
    },
};

module.exports = mapController;