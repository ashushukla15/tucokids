/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized error responses
 */
const response = require('../utils/response.util');

/**
 * Error handler middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.message);
    console.error('Stack:', err.stack);

    // Handle specific error types
    if (err.name === 'ValidationError') {
        return response.validationError(res, err.details || [err.message]);
    }

    if (err.code === 'ER_NO_SUCH_TABLE') {
        return response.databaseError(res, 'Database table not found');
    }

    if (err.code === 'ER_BAD_FIELD_ERROR') {
        // Column not found - this shouldn't happen with our IFNULL wrappers
        // but handle gracefully just in case
        return response.databaseError(res, 'Database column configuration error');
    }

    if (err.code === 'ECONNREFUSED') {
        return response.databaseError(res, 'Database connection refused');
    }

    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        return response.databaseError(res, 'Database access denied');
    }

    // Default error response
    const statusCode = err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message;

    return response.error(res, 'INTERNAL_ERROR', message, statusCode);
};

module.exports = errorHandler;
