/**
 * Route Aggregator
 * Combines all API routes under their respective prefixes
 */
const express = require('express');
const router = express.Router();

const platformRoutes = require('./platform.routes');
const productRoutes = require('./product.routes');
const diagnosticRoutes = require('./diagnostic.routes');
const healthRoutes = require('./health.routes');
const cityRoutes = require('./city.routes');
const filterRoutes = require('./filter.routes');

// Mount routes
router.use('/platform', platformRoutes);
router.use('/products', productRoutes);
router.use('/diagnostic', diagnosticRoutes);
router.use('/health', healthRoutes);
router.use('/city', cityRoutes);
router.use('/filters', filterRoutes);

// Root API info
router.get('/', (req, res) => {
    res.json({
        name: 'Corn Analytics API',
        version: '2.0.0',
        description: 'Analytics Dashboard Backend using master_pdp_plucck table',
        endpoints: {
            filters: {
                platforms: 'GET /api/filters/platforms',
                cities: 'GET /api/filters/cities',
                areas: 'GET /api/filters/areas',
                pincodes: 'GET /api/filters/pincodes',
                weekdays: 'GET /api/filters/weekdays',
                all: 'GET /api/filters/all',
                dateRange: 'GET /api/filters/date-range'
            },
            platform: {
                overview: 'GET /api/platform/overview',
                osaTrend: 'GET /api/platform/osa-trend',
                gmvTrend: 'GET /api/platform/gmv-trend',
                oosByPlatform: 'GET /api/platform/oos-by-platform',
                compare: 'GET /api/platform/compare',
                discountByPlatform: 'GET /api/platform/discount-by-platform',
                list: 'GET /api/platform/list'
            },
            products: {
                summary: 'GET /api/products/summary',
                topGainers: 'GET /api/products/top-gainers',
                topDecliners: 'GET /api/products/top-decliners',
                highDiscountLowOsa: 'GET /api/products/high-discount-low-osa',
                discountVsOsa: 'GET /api/products/discount-vs-osa',
                trend: 'GET /api/products/:web_pid/trend'
            },
            city: {
                topGainers: 'GET /api/city/top-gainers',
                topDecliners: 'GET /api/city/top-decliners',
                summary: 'GET /api/city/summary',
                list: 'GET /api/city/list',
                skuData: 'GET /api/city/sku-data'
            },
            diagnostic: {
                table: 'GET /api/diagnostic/table',
                export: 'GET /api/diagnostic/export',
                summary: 'GET /api/diagnostic/summary',
                skuView: 'GET /api/diagnostic/sku-view',
                skuExport: 'GET /api/diagnostic/sku-export'
            },
            health: {
                check: 'GET /api/health',
                ping: 'GET /api/health/ping'
            }
        },
        supportedFilters: ['platform_name', 'city', 'area_name', 'pincode', 'weekday', 'start_date', 'end_date']
    });
});

module.exports = router;
