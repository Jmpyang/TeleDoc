
const Facility = require('../models/Facility');
const { AppError } = require('../../utils/appError');
const logger = require('../../utils/logger');
const { sequelize } = require('../../config/database'); // For raw queries if needed for spatial search

const mapService = {
    /**
     * Fetches all medical facilities.
     * @returns {Promise<Facility[]>} Array of facility objects.
     */
    async getAllFacilities() {
        try {
            const facilities = await Facility.findAll();
            return facilities;
        } catch (error) {
            logger.error(`Error fetching all facilities: ${error.message}`, error);
            throw new AppError('Could not retrieve facilities.', 500);
        }
    },

    /**
     * Fetches a specific facility by ID.
     * @param {string} facilityId - ID of the facility.
     * @returns {Promise<Facility>} Facility object.
     */
    async getFacilityById(facilityId) {
        try {
            const facility = await Facility.findByPk(facilityId);
            if (!facility) {
                throw new AppError('Facility not found.', 404);
            }
            return facility;
        } catch (error) {
            logger.error(`Error fetching facility ${facilityId}: ${error.message}`, error);
            if (error instanceof AppError) throw error;
            throw new AppError('Could not retrieve facility details.', 500);
        }
    },

    /**
     * Fetches facilities nearby a given latitude and longitude.
     * This is a simplified distance calculation. For production, consider PostGIS (PostgreSQL extension)
     * for advanced spatial queries if precision and complex geometries are needed.
     *
     * @param {number} latitude - User's current latitude.
     * @param {number} longitude - User's current longitude.
     * @param {number} radiusKm - Search radius in kilometers.
     * @returns {Promise<Facility[]>} Array of nearby facility objects.
     */
    async getNearbyFacilities(latitude, longitude, radiusKm) {
        try {
            // Using Haversine formula for distance calculation in SQL query
            // This assumes latitude/longitude columns exist in the Facility model
            // For production-grade geospatial queries, PostGIS is highly recommended.
            const query = `
                SELECT
                    *,
                    ( 6371 * acos( cos( radians(:latitude) ) * cos( radians( latitude ) )
                    * cos( radians( longitude ) - radians(:longitude) ) + sin( radians(:latitude) )
                    * sin( radians( latitude ) ) ) ) AS distance
                FROM
                    facilities
                HAVING
                    distance <= :radiusKm
                ORDER BY
                    distance
            `;

            const facilities = await sequelize.query(query, {
                replacements: { latitude, longitude, radiusKm },
                type: sequelize.QueryTypes.SELECT,
                model: Facility, // Map results to Facility model instances
                mapToModel: true // Important for mapping raw results to model instances
            });

            // Filter out facilities where latitude/longitude are null if the Haversine formula returns invalid distances
            return facilities.filter(f => f.distance !== null);

        } catch (error) {
            logger.error(`Error fetching nearby facilities for lat ${latitude}, lon ${longitude}: ${error.message}`, error);
            throw new AppError('Could not retrieve nearby facilities.', 500);
        }
    }
};

module.exports = mapService;