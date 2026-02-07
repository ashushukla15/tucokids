/**
 * City Controller
 * Handles city-level analytics API requests
 * Updated for master_pdp_plucck with full filter support
 */
const cityService = require('../services/city.service');
const response = require('../utils/response.util');

/**
 * Build filters object from request query
 */
const buildFiltersFromQuery = (query) => ({
    platformName: query.platform_name || 'all',
    city: query.city || 'all',
    areaName: query.area_name || 'all',
    pincode: query.pincode || 'all',
    weekday: query.weekday || 'all',
    startDate: query.start_date,
    endDate: query.end_date
});

/**
 * Get top OSA gainers by city
 * GET /api/city/top-gainers
 */
const getTopGainers = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { limit } = req.query;

    const data = await cityService.getTopGainersByCity({
        ...filters,
        limit
    });

    return response.success(res, data, 'Top gainers by city retrieved successfully');
};

/**
 * Get top OSA decliners by city
 * GET /api/city/top-decliners
 */
const getTopDecliners = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { limit } = req.query;

    const data = await cityService.getTopDeclinersByCity({
        ...filters,
        limit
    });

    return response.success(res, data, 'Top decliners by city retrieved successfully');
};

/**
 * Get city summary with aggregated metrics
 * GET /api/city/summary
 */
const getCitySummary = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { page, limit } = req.query;

    const result = await cityService.getCitySummary({
        ...filters,
        page,
        limit
    });

    return response.paginated(
        res,
        result.data,
        result.pagination,
        'City summary retrieved successfully'
    );
};

/**
 * Get available cities list
 * GET /api/city/list
 */
const getCityList = async (req, res) => {
    const cities = await cityService.getAvailableCities();
    return response.success(res, cities, 'Cities list retrieved successfully');
};

/**
 * Get SKU performance data by city
 * GET /api/city/sku-data
 */
const getSkuCityData = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { search, sort_by, order, page, limit } = req.query;

    const result = await cityService.getSkuCityData({
        ...filters,
        search,
        sortBy: sort_by,
        order,
        page,
        limit
    });

    return response.paginated(
        res,
        result.data,
        result.pagination,
        'SKU city data retrieved successfully'
    );
};

module.exports = {
    getTopGainers,
    getTopDecliners,
    getCitySummary,
    getCityList,
    getSkuCityData
};
