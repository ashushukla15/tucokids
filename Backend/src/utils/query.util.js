/**
 * Query Builder Utilities
 * Helpers for building safe, optimized SQL queries with IFNULL for resilience
 * Updated for master_pdp_plucck table
 */

/**
 * Build a safe column reference with IFNULL fallback
 * @param {string} column - Column name
 * @param {number} defaultValue - Default value if NULL (default: 0)
 * @returns {string} Safe SQL column reference
 */
const safeColumn = (column, defaultValue = 0) => {
    return `IFNULL(${column}, ${defaultValue})`;
};

/**
 * Build a safe AVG aggregation
 * @param {string} column - Column name
 * @param {string} alias - Result alias
 * @returns {string} Safe AVG SQL
 */
const safeAvg = (column, alias) => {
    return `IFNULL(AVG(${column}), 0) as ${alias}`;
};

/**
 * Build a safe SUM aggregation
 * @param {string} column - Column name
 * @param {string} alias - Result alias
 * @returns {string} Safe SUM SQL
 */
const safeSum = (column, alias) => {
    return `IFNULL(SUM(${column}), 0) as ${alias}`;
};

/**
 * Build a safe COUNT aggregation
 * @param {string} column - Column name (or *)
 * @param {string} alias - Result alias
 * @returns {string} Safe COUNT SQL
 */
const safeCount = (column, alias) => {
    return `IFNULL(COUNT(${column}), 0) as ${alias}`;
};

/**
 * Build a safe MIN aggregation
 * @param {string} column - Column name
 * @param {string} alias - Result alias
 * @returns {string} Safe MIN SQL
 */
const safeMin = (column, alias) => {
    return `IFNULL(MIN(${column}), 0) as ${alias}`;
};

/**
 * Build a safe MAX aggregation
 * @param {string} column - Column name
 * @param {string} alias - Result alias
 * @returns {string} Safe MAX SQL
 */
const safeMax = (column, alias) => {
    return `IFNULL(MAX(${column}), 0) as ${alias}`;
};

/**
 * Build platform filter condition
 * @param {string} platformName - Platform name or 'all'
 * @returns {Object} SQL condition and params
 */
const buildPlatformFilter = (platformName) => {
    if (!platformName || platformName.toLowerCase() === 'all') {
        return { condition: '1=1', params: [] };
    }
    return { condition: 'platform_name = ?', params: [platformName] };
};

/**
 * Build city filter condition
 * @param {string} city - City name or 'all'
 * @returns {Object} SQL condition and params
 */
const buildCityFilter = (city) => {
    if (!city || city.toLowerCase() === 'all') {
        return { condition: '1=1', params: [] };
    }
    return { condition: 'city = ?', params: [city] };
};

/**
 * Build area name filter condition
 * @param {string} areaName - Area name or 'all'
 * @returns {Object} SQL condition and params
 */
const buildAreaNameFilter = (areaName) => {
    if (!areaName || areaName.toLowerCase() === 'all') {
        return { condition: '1=1', params: [] };
    }
    return { condition: 'area_name = ?', params: [areaName] };
};

/**
 * Build pincode filter condition
 * @param {string|number} pincode - Pincode or 'all'
 * @returns {Object} SQL condition and params
 */
const buildPincodeFilter = (pincode) => {
    if (!pincode || pincode === 'all' || pincode === '') {
        return { condition: '1=1', params: [] };
    }
    return { condition: 'pincode = ?', params: [parseInt(pincode)] };
};

/**
 * Build weekday filter condition
 * @param {string} weekday - Weekday name or 'all'
 * @returns {Object} SQL condition and params
 */
const buildWeekdayFilter = (weekday) => {
    if (!weekday || weekday.toLowerCase() === 'all') {
        return { condition: '1=1', params: [] };
    }
    return { condition: 'Weekdays = ?', params: [weekday] };
};

/**
 * Build date range filter condition
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @param {string} dateColumn - Column name for date (default: crawled_on)
 * @returns {Object} SQL condition and params
 */
const buildDateRangeFilter = (startDate, endDate, dateColumn = 'crawled_on') => {
    if (!startDate || !endDate) {
        return { condition: '1=1', params: [] };
    }
    // Database already stores IST times, no offset needed
    const adjustedDate = `DATE(${dateColumn})`;
    return {
        condition: `${adjustedDate} BETWEEN ? AND ?`,
        params: [startDate, endDate]
    };
};

/**
 * Build all filters combined
 * @param {Object} filters - Filter object with all filter values
 * @returns {Object} Combined SQL condition and params
 */
const buildAllFilters = (filters) => {
    const {
        platformName,
        city,
        areaName,
        pincode,
        weekday,
        startDate,
        endDate
    } = filters;

    const platformFilter = buildPlatformFilter(platformName);
    const cityFilter = buildCityFilter(city);
    const areaFilter = buildAreaNameFilter(areaName);
    const pincodeFilter = buildPincodeFilter(pincode);
    const weekdayFilter = buildWeekdayFilter(weekday);
    const dateFilter = buildDateRangeFilter(startDate, endDate);

    const conditions = [
        dateFilter.condition,
        platformFilter.condition,
        cityFilter.condition,
        areaFilter.condition,
        pincodeFilter.condition,
        weekdayFilter.condition
    ].join(' AND ');

    const params = [
        ...dateFilter.params,
        ...platformFilter.params,
        ...cityFilter.params,
        ...areaFilter.params,
        ...pincodeFilter.params,
        ...weekdayFilter.params
    ];

    return { condition: conditions, params };
};

/**
 * Build ORDER BY clause
 * @param {string} sortBy - Column to sort by
 * @param {string} order - Sort order (asc/desc)
 * @param {Array} allowedColumns - List of allowed sort columns
 * @returns {string} ORDER BY clause
 */
const buildOrderBy = (sortBy, order, allowedColumns) => {
    const safeCol = allowedColumns.includes(sortBy) ? sortBy : allowedColumns[0];
    const safeOrder = order && order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    return `ORDER BY ${safeCol} ${safeOrder}`;
};

/**
 * Build LIMIT OFFSET clause for pagination
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Object} SQL clause and params
 */
const buildPagination = (page, limit) => {
    const offset = (page - 1) * limit;
    return {
        clause: 'LIMIT ? OFFSET ?',
        params: [limit, offset]
    };
};

/**
 * Build search condition for LIKE queries
 * @param {string} searchTerm - Search term
 * @param {Array} columns - Columns to search in
 * @returns {Object} SQL condition and params
 */
const buildSearchFilter = (searchTerm, columns) => {
    if (!searchTerm || searchTerm.trim() === '') {
        return { condition: '1=1', params: [] };
    }

    const conditions = columns.map(col => `${col} LIKE ?`);
    const params = columns.map(() => `%${searchTerm}%`);

    return {
        condition: `(${conditions.join(' OR ')})`,
        params
    };
};

module.exports = {
    safeColumn,
    safeAvg,
    safeSum,
    safeCount,
    safeMin,
    safeMax,
    buildPlatformFilter,
    buildCityFilter,
    buildAreaNameFilter,
    buildPincodeFilter,
    buildWeekdayFilter,
    buildDateRangeFilter,
    buildAllFilters,
    buildOrderBy,
    buildPagination,
    buildSearchFilter
};

