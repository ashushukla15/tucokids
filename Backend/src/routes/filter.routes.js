/**
 * Filter Routes
 * API routes for filter dropdown endpoints
 */
const express = require('express');
const router = express.Router();
const filterController = require('../controllers/filter.controller');
const asyncHandler = require('../middlewares/asyncHandler');

// GET /api/filters/platforms - Get all available platforms
router.get('/platforms', asyncHandler(filterController.getPlatforms));

// GET /api/filters/cities - Get all available cities
router.get('/cities', asyncHandler(filterController.getCities));

// GET /api/filters/areas - Get available areas (optionally filtered by city)
router.get('/areas', asyncHandler(filterController.getAreas));

// GET /api/filters/pincodes - Get available pincodes (optionally filtered)
router.get('/pincodes', asyncHandler(filterController.getPincodes));

// GET /api/filters/weekdays - Get all available weekdays
router.get('/weekdays', asyncHandler(filterController.getWeekdays));

// GET /api/filters/all - Get all filter options combined
router.get('/all', asyncHandler(filterController.getAllFilters));

// GET /api/filters/date-range - Get min/max date range
router.get('/date-range', asyncHandler(filterController.getDateRange));

module.exports = router;
