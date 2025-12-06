
const { formatResponse } = require('../utils/helpers');
const logger = require('../utils/logger');

const validateInput = (schema, source = 'body') => {
    return (req, res, next) => {
        const { error } = schema.validate(req[source], { abortEarly: false, allowUnknown: false });

        if (error) {
            const errors = error.details.map(detail => detail.message);
            logger.warn(`Validation error in ${source} for ${req.path}: ${errors.join(', ')}`);
            return res.status(400).json(formatResponse(false, 'Validation failed', errors));
        }
        next();
    };
};

module.exports = { validateInput };