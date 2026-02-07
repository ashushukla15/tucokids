/**
 * Request Validation Middleware
 * Validates request parameters using Joi schemas
 */
const response = require('../utils/response.util');

/**
 * Create validation middleware for a Joi schema
 * @param {Object} schema - Joi schema object with query, body, params
 * @returns {Function} Express middleware function
 */
const validateRequest = (schema) => {
    return (req, res, next) => {
        const errors = [];

        // Validate query parameters
        if (schema.query) {
            const { error, value } = schema.query.validate(req.query, { abortEarly: false });
            if (error) {
                errors.push(...error.details.map(d => ({
                    field: d.path.join('.'),
                    message: d.message,
                    type: 'query'
                })));
            } else {
                req.query = value;
            }
        }

        // Validate body
        if (schema.body) {
            const { error, value } = schema.body.validate(req.body, { abortEarly: false });
            if (error) {
                errors.push(...error.details.map(d => ({
                    field: d.path.join('.'),
                    message: d.message,
                    type: 'body'
                })));
            } else {
                req.body = value;
            }
        }

        // Validate URL parameters
        if (schema.params) {
            const { error, value } = schema.params.validate(req.params, { abortEarly: false });
            if (error) {
                errors.push(...error.details.map(d => ({
                    field: d.path.join('.'),
                    message: d.message,
                    type: 'params'
                })));
            } else {
                req.params = value;
            }
        }

        if (errors.length > 0) {
            return response.validationError(res, errors);
        }

        next();
    };
};

module.exports = validateRequest;
