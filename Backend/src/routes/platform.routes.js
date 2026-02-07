/**
 * Platform Routes
 * Defines all platform-related API endpoints
 */
const express = require('express');
const router = express.Router();
const platformController = require('../controllers/platform.controller');
const validateRequest = require('../middlewares/validateRequest');
const asyncHandler = require('../middlewares/asyncHandler');
const {
    overviewSchema,
    compareSchema,
    oosByPlatformSchema,
    gmvTrendSchema
} = require('../validators/platform.validator');

// GET /api/platform/overview - Platform overview with KPIs and trend
router.get(
    '/overview',
    validateRequest(overviewSchema),
    asyncHandler(platformController.getOverview)
);

// GET /api/platform/osa-trend - OSA trend data
router.get(
    '/osa-trend',
    validateRequest(overviewSchema),
    asyncHandler(platformController.getOsaTrend)
);

// GET /api/platform/gmv-trend - GMV loss trend
router.get(
    '/gmv-trend',
    validateRequest(gmvTrendSchema),
    asyncHandler(platformController.getGmvTrend)
);

// GET /api/platform/oos-by-platform - OOS instances by platform
router.get(
    '/oos-by-platform',
    validateRequest(oosByPlatformSchema),
    asyncHandler(platformController.getOosByPlatform)
);

// GET /api/platform/compare - Platform comparison data
router.get(
    '/compare',
    validateRequest(compareSchema),
    asyncHandler(platformController.getPlatformComparison)
);

// GET /api/platform/discount-by-platform - Discount by platform
router.get(
    '/discount-by-platform',
    validateRequest(oosByPlatformSchema),
    asyncHandler(platformController.getDiscountByPlatform)
);

// GET /api/platform/list - Available platforms list
router.get(
    '/list',
    asyncHandler(platformController.getPlatformList)
);

module.exports = router;
