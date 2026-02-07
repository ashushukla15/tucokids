/**
 * Product Routes
 * Defines all product-related API endpoints
 */
const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const validateRequest = require('../middlewares/validateRequest');
const asyncHandler = require('../middlewares/asyncHandler');
const {
    summarySchema,
    topMoversSchema,
    trendSchema,
    highDiscountLowOsaSchema
} = require('../validators/product.validator');

// GET /api/products/summary - Product summary with pagination
router.get(
    '/summary',
    validateRequest(summarySchema),
    asyncHandler(productController.getSummary)
);

// GET /api/products/top-gainers - Top OSA gainers
router.get(
    '/top-gainers',
    validateRequest(topMoversSchema),
    asyncHandler(productController.getTopGainers)
);

// GET /api/products/top-decliners - Top OSA decliners
router.get(
    '/top-decliners',
    validateRequest(topMoversSchema),
    asyncHandler(productController.getTopDecliners)
);

// GET /api/products/high-discount-low-osa - High discount low OSA products
router.get(
    '/high-discount-low-osa',
    validateRequest(highDiscountLowOsaSchema),
    asyncHandler(productController.getHighDiscountLowOsa)
);

// GET /api/products/discount-vs-osa - Discount vs OSA scatter plot data
router.get(
    '/discount-vs-osa',
    validateRequest(summarySchema),
    asyncHandler(productController.getDiscountVsOsa)
);

// GET /api/products/discount-stats - Discount range analysis
router.get(
    '/discount-stats',
    validateRequest(summarySchema),
    asyncHandler(productController.getDiscountStats)
);

// GET /api/products/:web_pid/trend - Product trend (day-wise)
router.get(
    '/:web_pid/trend',
    validateRequest(trendSchema),
    asyncHandler(productController.getProductTrend)
);

module.exports = router;
