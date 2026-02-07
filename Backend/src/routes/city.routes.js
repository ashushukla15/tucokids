/**
 * City Routes
 * Defines all city-level analytics API endpoints
 */
const express = require('express');
const router = express.Router();
const cityController = require('../controllers/city.controller');
const validateRequest = require('../middlewares/validateRequest');
const asyncHandler = require('../middlewares/asyncHandler');
const {
    cityTopMoversSchema,
    citySummarySchema,
    skuCityDataSchema,
    cityListSchema
} = require('../validators/city.validator');

// GET /api/city/top-gainers - Top OSA gainers by city
router.get(
    '/top-gainers',
    validateRequest(cityTopMoversSchema),
    asyncHandler(cityController.getTopGainers)
);

// GET /api/city/top-decliners - Top OSA decliners by city
router.get(
    '/top-decliners',
    validateRequest(cityTopMoversSchema),
    asyncHandler(cityController.getTopDecliners)
);

// GET /api/city/summary - City-wise aggregated summary
router.get(
    '/summary',
    validateRequest(citySummarySchema),
    asyncHandler(cityController.getCitySummary)
);

// GET /api/city/list - Available cities list
router.get(
    '/list',
    validateRequest(cityListSchema),
    asyncHandler(cityController.getCityList)
);

// GET /api/city/sku-data - SKU performance by city
router.get(
    '/sku-data',
    validateRequest(skuCityDataSchema),
    asyncHandler(cityController.getSkuCityData)
);

module.exports = router;
