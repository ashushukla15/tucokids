/**
 * Health Routes
 * Defines health check and system status endpoints
 */
const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');
const asyncHandler = require('../middlewares/asyncHandler');

// GET /api/health - Full health check with DB status
router.get('/', asyncHandler(healthController.healthCheck));

// GET /api/ping - Simple ping
router.get('/ping', healthController.ping);

module.exports = router;
