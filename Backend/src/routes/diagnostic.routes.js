/**
 * Diagnostic Routes
 * Defines all diagnostic table API endpoints
 */
const express = require('express');
const router = express.Router();
const diagnosticController = require('../controllers/diagnostic.controller');
const validateRequest = require('../middlewares/validateRequest');
const asyncHandler = require('../middlewares/asyncHandler');
const { tableSchema, exportSchema } = require('../validators/diagnostic.validator');

// GET /api/diagnostic/table - Diagnostic table with filters and pagination
router.get(
    '/table',
    validateRequest(tableSchema),
    asyncHandler(diagnosticController.getTable)
);

// GET /api/diagnostic/export - Export diagnostic data as CSV
router.get(
    '/export',
    validateRequest(exportSchema),
    asyncHandler(diagnosticController.exportCsv)
);

// GET /api/diagnostic/summary - Diagnostic summary statistics
router.get(
    '/summary',
    validateRequest(tableSchema),
    asyncHandler(diagnosticController.getSummary)
);

// GET /api/diagnostic/sku-view - Aggregated SKU diagnostic view (for frontend table)
router.get(
    '/sku-view',
    validateRequest(tableSchema),
    asyncHandler(diagnosticController.getSkuView)
);

// GET /api/diagnostic/sku-export - Export SKU diagnostic view as CSV
router.get(
    '/sku-export',
    validateRequest(exportSchema),
    asyncHandler(diagnosticController.exportSkuCsv)
);

module.exports = router;
