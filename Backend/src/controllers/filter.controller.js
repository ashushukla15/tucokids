/**
 * Filter Controller
 * Request handlers for filter dropdown endpoints
 */
const filterService = require('../services/filter.service');
const { success } = require('../utils/response.util');

/**
 * Get available platforms
 */
const getPlatforms = async (req, res) => {
    const platforms = await filterService.getAvailablePlatforms();
    return success(res, platforms, 'Platforms retrieved successfully');
};

/**
 * Get available cities
 */
const getCities = async (req, res) => {
    const cities = await filterService.getAvailableCities();
    return success(res, cities, 'Cities retrieved successfully');
};

/**
 * Get available areas (optionally filtered by city)
 */
const getAreas = async (req, res) => {
    const { city } = req.query;
    const areas = await filterService.getAvailableAreas(city);
    return success(res, areas, 'Areas retrieved successfully');
};

/**
 * Get available pincodes (optionally filtered by city and area)
 */
const getPincodes = async (req, res) => {
    const { city, area_name } = req.query;
    const pincodes = await filterService.getAvailablePincodes(city, area_name);
    return success(res, pincodes, 'Pincodes retrieved successfully');
};

/**
 * Get available weekdays
 */
const getWeekdays = async (req, res) => {
    const weekdays = await filterService.getAvailableWeekdays();
    return success(res, weekdays, 'Weekdays retrieved successfully');
};

/**
 * Get all filter options (for initial load)
 */
const getAllFilters = async (req, res) => {
    const filters = await filterService.getAllFilterOptions();
    const dateRange = await filterService.getDateRange();
    return success(res, {
        ...filters,
        dateRange
    }, 'All filters retrieved successfully');
};

/**
 * Get date range
 */
const getDateRange = async (req, res) => {
    const dateRange = await filterService.getDateRange();
    return success(res, dateRange, 'Date range retrieved successfully');
};

module.exports = {
    getPlatforms,
    getCities,
    getAreas,
    getPincodes,
    getWeekdays,
    getAllFilters,
    getDateRange
};
