/**
 * Platform Service
 * Business logic for platform-related analytics queries
 * Uses master_pdp_plucck table with full filter support
 */
const { query } = require('../config/db');
const config = require('../config');
const {
  buildAllFilters,
  buildDateRangeFilter,
  buildPlatformFilter
} = require('../utils/query.util');

const TABLE = config.tables.master;

/**
 * Get platform overview KPIs
 * @param {Object} filters - All filter parameters
 * @returns {Object} KPI metrics
 */
const getOverviewKpis = async (filters) => {
  const { condition, params } = buildAllFilters(filters);

  const sql = `
        SELECT 
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as overall_osa_pct,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as total_oos_instances,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as total_gmv_loss,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN web_pid END) as active_assortment,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            COUNT(DISTINCT web_pid) as total_skus,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN web_pid END) as in_stock_skus
        FROM ${TABLE}
        WHERE ${condition}
    `;

  const results = await query(sql, params);

  return results[0] || {
    overall_osa_pct: 0,
    total_oos_instances: 0,
    total_gmv_loss: 0,
    active_assortment: 0,
    avg_discount_pct: 0,
    total_skus: 0,
    in_stock_skus: 0
  };
};

/**
 * Get daily OSA trend
 * @param {Object} filters - All filter parameters
 * @returns {Array} Daily trend data
 */
const getDailyOsaTrend = async (filters) => {
  const { condition, params } = buildAllFilters(filters);

  const sql = `
        SELECT 
            DATE(crawled_on) as date,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as oos_instances
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY DATE(crawled_on)
        ORDER BY date ASC
    `;

  return await query(sql, params);
};

/**
 * Get GMV loss trend
 * @param {Object} filters - All filter parameters
 * @returns {Array} GMV loss trend data
 */
const getGmvLossTrend = async (filters) => {
  const { condition, params } = buildAllFilters(filters);

  const sql = `
        SELECT 
            DATE(crawled_on) as date,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY DATE(crawled_on)
        ORDER BY date ASC
    `;

  return await query(sql, params);
};

/**
 * Get OOS instances by platform
 * @param {Object} filters - All filter parameters (without platform filter)
 * @returns {Array} OOS by platform data
 */
const getOosByPlatform = async (filters) => {
  // Remove platform filter for this query as we're grouping by platform
  const filtersWithoutPlatform = { ...filters, platformName: 'all' };
  const { condition, params } = buildAllFilters(filtersWithoutPlatform);

  const sql = `
        SELECT 
            platform_name,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as oos_instances,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY platform_name
        ORDER BY oos_instances DESC
    `;

  return await query(sql, params);
};

/**
 * Get platform comparison data
 * @param {Object} filters - All filter parameters
 * @returns {Array} Platform comparison data
 */
const getPlatformComparison = async (filters) => {
  const filtersWithoutPlatform = { ...filters, platformName: 'all' };
  const { condition, params } = buildAllFilters(filtersWithoutPlatform);

  const sql = `
        SELECT 
            platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as oos_instances,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN web_pid END) as active_assortment,
            COUNT(DISTINCT web_pid) as total_skus,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN web_pid END) as in_stock_skus
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY platform_name
        ORDER BY platform_name ASC
    `;

  return await query(sql, params);
};

/**
 * Get average discount by platform
 * @param {Object} filters - All filter parameters
 * @returns {Array} Discount by platform data
 */
const getDiscountByPlatform = async (filters) => {
  const filtersWithoutPlatform = { ...filters, platformName: 'all' };
  const { condition, params } = buildAllFilters(filtersWithoutPlatform);

  const sql = `
        SELECT 
            platform_name,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY platform_name
        ORDER BY avg_discount_pct DESC
    `;

  return await query(sql, params);
};

/**
 * Get list of all available platforms
 * @returns {Array} Platform list
 */
const getAvailablePlatforms = async () => {
  const sql = `
        SELECT DISTINCT platform_name
        FROM ${TABLE}
        WHERE platform_name IS NOT NULL AND platform_name != ''
        ORDER BY platform_name ASC
    `;

  const results = await query(sql);
  return results.map(r => r.platform_name);
};

module.exports = {
  getOverviewKpis,
  getDailyOsaTrend,
  getGmvLossTrend,
  getOosByPlatform,
  getPlatformComparison,
  getDiscountByPlatform,
  getAvailablePlatforms
};
