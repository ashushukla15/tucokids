/**
 * Configuration Aggregator
 * Centralizes all configuration settings
 */
require('dotenv').config();

const config = {
    // Server settings
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT) || 3000,

    // Database settings
    db: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10
    },

    // API settings
    api: {
        prefix: process.env.API_PREFIX || '/api',
        defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE) || 20,
        maxPageSize: parseInt(process.env.MAX_PAGE_SIZE) || 100
    },

    // Date range presets (in days)
    dateRanges: {
        week: 7,
        month: 30,
        quarter: 90,
        extended: 120
    },

    // Table name - using master_pdp_tuco for all queries
    tables: {
        master: 'master_pdp_tuco'
    },

    // Column mappings for master_pdp_plucck
    columns: {
        dateColumn: 'crawled_on',
        weekdayColumn: 'Weekdays',
        platformColumn: 'platform_name',
        cityColumn: 'city',
        areaColumn: 'area_name',
        pincodeColumn: 'pincode',
        productNameColumn: 'product_name',
        webPidColumn: 'web_pid',
        osaColumn: 'osa',
        osRemarkColumn: 'osa_remark',
        mrpColumn: 'price_rp',
        spColumn: 'price_sp',
        grammageColumn: 'grammage',
        pfIdColumn: 'pf_id',
        pfNameColumn: 'pf_name'
    }
};

module.exports = config;
