/**
 * Platform Controller
 * Handles platform-related API requests
 * Updated for master_pdp_plucck with full filter support
 */
const platformService = require('../services/platform.service');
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
 * Get platform overview (KPIs + daily trend)
 * GET /api/platform/overview
 */
const getOverview = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);

    // Get KPIs and trend in parallel
    const [kpis, dailyTrend] = await Promise.all([
        platformService.getOverviewKpis(filters),
        platformService.getDailyOsaTrend(filters)
    ]);

    return response.success(res, {
        kpis,
        daily_trend: dailyTrend
    }, 'Platform overview retrieved successfully');
};

/**
 * Get OSA trend data
 * GET /api/platform/osa-trend
 */
const getOsaTrend = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const trend = await platformService.getDailyOsaTrend(filters);
    return response.success(res, trend, 'OSA trend retrieved successfully');
};

/**
 * Get GMV loss trend
 * GET /api/platform/gmv-trend
 */
const getGmvTrend = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const trend = await platformService.getGmvLossTrend(filters);
    return response.success(res, trend, 'GMV loss trend retrieved successfully');
};

/**
 * Get OOS instances by platform
 * GET /api/platform/oos-by-platform
 */
const getOosByPlatform = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const data = await platformService.getOosByPlatform(filters);
    return response.success(res, data, 'OOS by platform retrieved successfully');
};

/**
 * Get platform comparison data
 * GET /api/platform/compare
 */
const getPlatformComparison = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const data = await platformService.getPlatformComparison(filters);
    return response.success(res, data, 'Platform comparison retrieved successfully');
};

/**
 * Get discount by platform
 * GET /api/platform/discount-by-platform
 */
const getDiscountByPlatform = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const data = await platformService.getDiscountByPlatform(filters);
    return response.success(res, data, 'Discount by platform retrieved successfully');
};

/**
 * Get available platforms list
 * GET /api/platform/list
 */
const getPlatformList = async (req, res) => {
    const platforms = await platformService.getAvailablePlatforms();
    return response.success(res, platforms, 'Platforms list retrieved successfully');
};

module.exports = {
    getOverview,
    getOsaTrend,
    getGmvTrend,
    getOosByPlatform,
    getPlatformComparison,
    getDiscountByPlatform,
    getPlatformList
};
