/**
 * Async Handler Middleware
 * Wraps async route handlers to catch errors automatically
 */

/**
 * Wrap an async function to catch errors and pass to error handler
 * @param {Function} fn - Async route handler function
 * @returns {Function} Wrapped function
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = asyncHandler;
