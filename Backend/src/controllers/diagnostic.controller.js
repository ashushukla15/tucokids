/**
 * Diagnostic Controller
 * Handles diagnostic table API requests
 * Updated for master_pdp_plucck with full filter support
 */
const diagnosticService = require('../services/diagnostic.service');
const response = require('../utils/response.util');
const { sendCsvResponse } = require('../utils/csv.util');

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
 * Get diagnostic table data with filters
 * GET /api/diagnostic/table
 */
const getTable = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { search, sort_by, order, page, limit } = req.query;

    const result = await diagnosticService.getDiagnosticTable({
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
        'Diagnostic table retrieved successfully'
    );
};

/**
 * Export diagnostic data as CSV
 * GET /api/diagnostic/export
 */
const exportCsv = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { search, sort_by, order } = req.query;

    const data = await diagnosticService.getDiagnosticExport({
        ...filters,
        search,
        sortBy: sort_by,
        order
    });

    return response.success(res, data, 'Diagnostic export data retrieved successfully');
};

/**
 * Get diagnostic summary statistics
 * GET /api/diagnostic/summary
 */
const getSummary = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);

    const summary = await diagnosticService.getDiagnosticSummary(filters);

    return response.success(res, summary, 'Diagnostic summary retrieved successfully');
};

/**
 * Get aggregated SKU diagnostic view (matches frontend table)
 * GET /api/diagnostic/sku-view
 */
const getSkuView = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { search, sort_by, order, page, limit } = req.query;

    const result = await diagnosticService.getSkuDiagnosticView({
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
        'SKU diagnostic view retrieved successfully'
    );
};

/**
 * Export SKU diagnostic view as CSV
 * GET /api/diagnostic/sku-export
 */
const exportSkuCsv = async (req, res) => {
    const filters = buildFiltersFromQuery(req.query);
    const { search, sort_by, order } = req.query;

    const data = await diagnosticService.getSkuDiagnosticExport({
        ...filters,
        search,
        sortBy: sort_by,
        order
    });

    const filename = `sku_diagnostic_${filters.startDate}_${filters.endDate}.csv`;
    return sendCsvResponse(res, data, filename);
};

module.exports = {
    getTable,
    exportCsv,
    getSummary,
    getSkuView,
    exportSkuCsv
};
