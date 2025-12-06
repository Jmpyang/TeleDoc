
const DOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const logger = require('../utils/logger');

// Setup DOMPurify with a JSDOM environment
const window = new JSDOM('').window;
const purify = DOMPurify(window);

exports.xssClean = (req, res, next) => {
    if (req.body) {
        for (const key in req.body) {
            if (typeof req.body[key] === 'string') {
                const cleanValue = purify.sanitize(req.body[key]);
                if (cleanValue !== req.body[key]) {
                    logger.warn(`XSS detected and cleaned in field: ${key} for path: ${req.path}`);
                }
                req.body[key] = cleanValue;
            }
        }
    }
    if (req.query) {
        for (const key in req.query) {
            if (typeof req.query[key] === 'string') {
                const cleanValue = purify.sanitize(req.query[key]);
                if (cleanValue !== req.query[key]) {
                    logger.warn(`XSS detected and cleaned in query param: ${key} for path: ${req.path}`);
                }
                req.query[key] = cleanValue;
            }
        }
    }
    if (req.params) {
        for (const key in req.params) {
            if (typeof req.params[key] === 'string') {
                const cleanValue = purify.sanitize(req.params[key]);
                if (cleanValue !== req.params[key]) {
                    logger.warn(`XSS detected and cleaned in path param: ${key} for path: ${req.path}`);
                }
                req.params[key] = cleanValue;
            }
        }
    }
    next();
};