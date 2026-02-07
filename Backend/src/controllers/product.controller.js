/**
 * Product Controller
 * Handles product-related API requests
 * Updated for master_pdp_plucck with full filter support
 */
const productService = require('../services/product.service');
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
 * Get product summary with pagination
 * GET /api/products/summary
 */
const getSummary = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { sort_by, order, page, limit, search } = req.query;

    const result = await productService.getProductSummary({
        ...filters,
        sortBy: sort_by,
        order,
        page,
        limit,
        search
    });

    return response.paginated(
        res,
        result.data,
        result.pagination,
        'Product summary retrieved successfully'
    );
};

/**
 * Get top OSA gainers
 * GET /api/products/top-gainers
 */
const getTopGainers = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { limit } = req.query;

    const data = await productService.getTopGainers({
        ...filters,
        limit
    });

    return response.success(res, data, 'Top gainers retrieved successfully');
};

/**
 * Get top OSA decliners
 * GET /api/products/top-decliners
 */
const getTopDecliners = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { limit } = req.query;

    const data = await productService.getTopDecliners({
        ...filters,
        limit
    });

    return response.success(res, data, 'Top decliners retrieved successfully');
};

/**
 * Get high discount low OSA products
 * GET /api/products/high-discount-low-osa
 */
const getHighDiscountLowOsa = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { discount_threshold, osa_threshold, page, limit } = req.query;

    const result = await productService.getHighDiscountLowOsa({
        ...filters,
        discountThreshold: discount_threshold,
        osaThreshold: osa_threshold,
        page,
        limit
    });

    return response.paginated(
        res,
        result.data,
        result.pagination,
        'High discount low OSA products retrieved successfully'
    );
};

/**
 * Get product trend (day-wise)
 * GET /api/products/:web_pid/trend
 */
const getProductTrend = async (req, res) => {
    const { web_pid } = req.params;
    const filters = buildFiltersFromQuery(req.query);

    const data = await productService.getProductTrend({
        webPid: web_pid,
        ...filters
    });

    if (!data || data.length === 0) {
        return response.notFound(res, `No trend data found for product: ${web_pid}`);
    }

    return response.success(res, data, 'Product trend retrieved successfully');
};

/**
 * Get discount vs OSA scatter data
 * GET /api/products/discount-vs-osa
 */
const getDiscountVsOsa = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);

    const data = await productService.getDiscountVsOsa(filters);

    return response.success(res, data, 'Discount vs OSA data retrieved successfully');
};

/**
 * Get discount stats (ranges)
 * GET /api/products/discount-stats
 */
const getDiscountStats = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const data = await productService.getDiscountStats(filters);
    return response.success(res, data, 'Discount stats retrieved successfully');
};

module.exports = {
    getSummary,
    getTopGainers,
    getTopDecliners,
    getHighDiscountLowOsa,
    getProductTrend,
    getDiscountVsOsa,
    getDiscountStats
};
