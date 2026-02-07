/**
 * Filter Service
 * Business logic for filter dropdown APIs
 * Queries master_pdp_live for distinct filter values
 */
const { query } = require('../config/db');
const config = require('../config');

const TABLE = config.tables.master;

/**
 * Get all available platforms
 * @returns {Array} Platform list
 */
const getAvailablePlatforms = async () => {
    const sql = `
        SELECT DISTINCT platform_name
        FROM ${TABLE}
        WHERE platform_name IS NOT NULL AND platform_name != ''
        ORDER BY platform_name ASC
    `;
    const results = await query(sql);
    return results.map(r => r.platform_name);
};

/**
 * Get all available cities
 * @returns {Array} City list
 */
const getAvailableCities = async () => {
    const sql = `
        SELECT DISTINCT city
        FROM ${TABLE}
        WHERE city IS NOT NULL AND city != ''
        ORDER BY city ASC
    `;
    const results = await query(sql);
    return results.map(r => r.city);
};

/**
 * Get available areas, optionally filtered by city
 * @param {string} city - Optional city filter
 * @returns {Array} Area list
 */
const getAvailableAreas = async (city = null) => {
    let sql = `
        SELECT DISTINCT area_name
        FROM ${TABLE}
        WHERE area_name IS NOT NULL AND area_name != ''
    `;
    const params = [];

    if (city && city.toLowerCase() !== 'all') {
        sql += ` AND city = ?`;
        params.push(city);
    }

    sql += ` ORDER BY area_name ASC LIMIT 500`;

    const results = await query(sql, params);
    return results.map(r => r.area_name);
};

/**
 * Get available pincodes, optionally filtered by city and area
 * @param {string} city - Optional city filter
 * @param {string} areaName - Optional area filter
 * @returns {Array} Pincode list
 */
const getAvailablePincodes = async (city = null, areaName = null) => {
    let sql = `
        SELECT DISTINCT pincode
        FROM ${TABLE}
        WHERE pincode IS NOT NULL
    `;
    const params = [];

    if (city && city.toLowerCase() !== 'all') {
        sql += ` AND city = ?`;
        params.push(city);
    }

    if (areaName && areaName.toLowerCase() !== 'all') {
        sql += ` AND area_name = ?`;
        params.push(areaName);
    }

    sql += ` ORDER BY pincode ASC LIMIT 500`;

    const results = await query(sql, params);
    return results.map(r => r.pincode);
};

/**
 * Get all available weekdays
 * @returns {Array} Weekday list
 */
const getAvailableWeekdays = async () => {
    const sql = `
        SELECT DISTINCT Weekdays
        FROM ${TABLE}
        WHERE Weekdays IS NOT NULL AND Weekdays != ''
        ORDER BY FIELD(Weekdays, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')
    `;
    const results = await query(sql);
    return results.map(r => r.Weekdays);
};

/**
 * Get all filter options combined (for initial page load)
 * @returns {Object} All filter options
 */
const getAllFilterOptions = async () => {
    const [platforms, cities, weekdays] = await Promise.all([
        getAvailablePlatforms(),
        getAvailableCities(),
        getAvailableWeekdays()
    ]);

    return {
        platforms,
        cities,
        weekdays
    };
};

/**
 * Get date range from data
 * @returns {Object} Min and max dates
 */
const getDateRange = async () => {
    const sql = `
        SELECT 
            DATE(MIN(crawled_on)) as min_date,
            DATE(MAX(crawled_on)) as max_date
        FROM ${TABLE}
    `;
    const results = await query(sql);
    return results[0] || { min_date: null, max_date: null };
};

module.exports = {
    getAvailablePlatforms,
    getAvailableCities,
    getAvailableAreas,
    getAvailablePincodes,
    getAvailableWeekdays,
    getAllFilterOptions,
    getDateRange
};
