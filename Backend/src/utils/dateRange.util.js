/**
 * Date Range Utilities
 * Helpers for handling date range filters
 */

/**
 * Get date range from preset
 * @param {string} preset - Preset name (week, month, quarter, extended)
 * @returns {Object} Start and end date
 */
const getDateRangeFromPreset = (preset) => {
    const endDate = new Date();
    const startDate = new Date();

    const presets = {
        week: 7,
        month: 30,
        quarter: 90,
        extended: 120
    };

    const days = presets[preset] || 7;
    startDate.setDate(startDate.getDate() - days);

    return {
        startDate: formatDate(startDate),
        endDate: formatDate(endDate)
    };
};

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Validate date format
 * @param {string} dateString - Date string to validate
 * @returns {boolean} Is valid date
 */
const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

/**
 * Get day of week from date
 * @param {string} dateString - Date string
 * @returns {string} Day name
 */
const getDayOfWeek = (dateString) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date(dateString);
    return days[date.getDay()];
};

/**
 * Calculate date difference in days
 * @param {string} startDate - Start date
 * @param {string} endDate - End date
 * @returns {number} Number of days
 */
const dateDiffInDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

module.exports = {
    getDateRangeFromPreset,
    formatDate,
    isValidDate,
    getDayOfWeek,
    dateDiffInDays
};
