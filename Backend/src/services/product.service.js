/**
 * Product Service
 * Business logic for product-related analytics queries
 * Uses master_pdp_tuco table with full filter support
 */
const { query } = require('../config/db');
const config = require('../config');
const {
  buildAllFilters,
  buildOrderBy,
  buildPagination,
  buildSearchFilter
} = require('../utils/query.util');

const TABLE = config.tables.master;

/**
 * Get product summary with pagination
 * @param {Object} params - Query parameters
 * @returns {Object} Products with pagination info
 */
const getProductSummary = async (params) => {
  const {
    platformName,
    city,
    areaName,
    pincode,
    weekday,
    startDate,
    endDate,
    sortBy,
    order,
    page,
    limit,
    search
  } = params;

  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const searchFilter = buildSearchFilter(search, ['product_name', 'web_pid']);
  const pagination = buildPagination(page, limit);

  // Get total count
  const countSql = `
        SELECT COUNT(DISTINCT web_pid) as total
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchFilter.condition}
    `;

  const countParams = [...filterParams, ...searchFilter.params];
  const countResult = await query(countSql, countParams);
  const total = countResult[0]?.total || 0;

  // Get paginated data
  const allowedSortColumns = ['osa_pct', 'gmv_loss', 'avg_discount_pct', 'avg_sp', 'product_name'];
  const orderByClause = buildOrderBy(sortBy || 'gmv_loss', order, allowedSortColumns);

  const sql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            MAX(grammage) as grammage,
            MAX(platform_name) as platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            ROUND(AVG(CASE WHEN osa = 1 THEN price_sp END), 2) as avg_sp,
            ROUND(MIN(CASE WHEN osa = 1 THEN price_sp END), 2) as min_sp,
            ROUND(MAX(CASE WHEN osa = 1 THEN price_sp END), 2) as max_sp,
            ROUND(AVG(CASE WHEN osa = 1 THEN price_rp END), 2) as mrp,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
            COUNT(DISTINCT pincode) as total_pincodes,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN pincode END) as in_stock_pincodes,
            'Listed' as assortment
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchFilter.condition}
        GROUP BY web_pid
        ${orderByClause}
        ${pagination.clause}
    `;

  const dataParams = [
    ...filterParams,
    ...searchFilter.params,
    ...pagination.params
  ];

  const data = await query(sql, dataParams);

  return {
    data,
    pagination: { page, limit, total }
  };
};

/**
 * Common helper for Top Movers (Gainers/Decliners)
 * Uses strict same-weekday comparison logic provided by user
 * @param {Object} params - Query params
 * @param {string} type - 'GAINER' or 'DECLINER'
 * @returns {Array} Top items
 */
const getTopMovers = async (params, type) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate, limit = 5 } = params;

  // Base filters (excluding date range for now)
  const filters = { platformName, city, areaName, pincode, weekday };
  const { condition, params: filterParams } = buildAllFilters(filters);

  const sortOrder = type === 'GAINER' ? 'DESC' : 'ASC';
  const limitValue = parseInt(limit) || 5;

  // Calculate previous week's date range (7 days before)
  const prevStartDate = new Date(startDate);
  prevStartDate.setDate(prevStartDate.getDate() - 7);
  const prevEndDate = new Date(endDate);
  prevEndDate.setDate(prevEndDate.getDate() - 7);

  const sql = `
    WITH current_week AS (
        SELECT
            web_pid,
            product_name,
            platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) AS osa_pct,
            COUNT(*) as total_crawls
        FROM ${TABLE}
        WHERE ${condition}
          AND DATE(crawled_on) BETWEEN ? AND ?
        GROUP BY web_pid, product_name, platform_name
    ),
    previous_week AS (
        SELECT
            web_pid,
            product_name,
            platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) AS osa_pct,
            COUNT(*) as total_crawls
        FROM ${TABLE}
        WHERE ${condition}
          AND DATE(crawled_on) BETWEEN ? AND ?
        GROUP BY web_pid, product_name, platform_name
    )
    SELECT
        c.web_pid,
        c.product_name,
        c.platform_name,
        p.osa_pct as prev_osa,
        c.osa_pct as current_osa,
        ROUND(c.osa_pct - p.osa_pct, 2) as osa_change,
        p.total_crawls as prev_crawl_count,
        c.total_crawls as curr_crawl_count
    FROM current_week c
    INNER JOIN previous_week p
        ON c.web_pid = p.web_pid
        AND c.platform_name = p.platform_name
    WHERE ABS(c.osa_pct - p.osa_pct) > 0
    ORDER BY osa_change ${sortOrder}
    LIMIT ?;
  `;

  const queryParams = [
    ...filterParams,
    startDate,
    endDate,
    ...filterParams,
    prevStartDate.toISOString().split('T')[0],
    prevEndDate.toISOString().split('T')[0],
    limitValue
  ];

  return await query(sql, queryParams);
};

/**
 * Get top OSA gainers
 * @param {Object} params - Query parameters
 * @returns {Array} Top gainers
 */
const getTopGainers = async (params) => {
  return await getTopMovers(params, 'GAINER');
};

/**
 * Get top OSA decliners
 * @param {Object} params - Query parameters
 * @returns {Array} Top decliners
 */
const getTopDecliners = async (params) => {
  return await getTopMovers(params, 'DECLINER');
};

/**
 * Get products with high discount but low OSA
 * @param {Object} params - Query parameters
 * @returns {Object} Products with pagination
 */
const getHighDiscountLowOsa = async (params) => {
  const {
    platformName,
    weekday,
    startDate,
    endDate,
    discountThreshold = 20,
    osaThreshold = 80,
    page,
    limit
  } = params;

  // Use platform filter if provided
  const filters = { platformName, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const pagination = buildPagination(page, limit);

  // Get total count
  const countSql = `
        SELECT COUNT(*) as total
        FROM (
            SELECT web_pid
            FROM ${TABLE}
            WHERE ${condition}
            GROUP BY web_pid
            HAVING AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END) > ${parseFloat(discountThreshold)}
               AND COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) < ${parseFloat(osaThreshold)}
        ) as subq
    `;

  const countResult = await query(countSql, filterParams);
  const total = countResult[0]?.total || 0;

  // Get data - Group by web_pid only, platform filter applied in WHERE clause
  const sql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            ROUND(AVG(CASE WHEN osa = 1 THEN price_rp END), 2) as avg_mrp,
            ROUND(AVG(CASE WHEN osa = 1 THEN price_sp END), 2) as avg_sp,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY web_pid
        HAVING AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END) > ${parseFloat(discountThreshold)}
           AND COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) < ${parseFloat(osaThreshold)}
        ORDER BY gmv_loss DESC
        ${pagination.clause}
    `;

  const dataParams = [...filterParams, ...pagination.params];
  const data = await query(sql, dataParams);

  // Add platform info from filter for frontend display
  const dataWithPlatform = data.map(row => ({
    ...row,
    platform_name: platformName && platformName !== 'all' ? platformName : 'Multiple'
  }));

  return {
    data: dataWithPlatform,
    pagination: { page, limit, total }
  };
};

/**
 * Get product trend (day-wise data for a specific product)
 * @param {Object} params - Query parameters
 * @returns {Array} Daily trend data
 */
const getProductTrend = async (params) => {
  const { webPid, platformName, city, areaName, pincode, weekday, startDate, endDate } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  const sql = `
        SELECT 
            DATE(crawled_on) as date,
            MAX(platform_name) as platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            ROUND(AVG(CASE WHEN osa = 1 THEN price_sp END), 2) as avg_sp,
            ROUND(MIN(CASE WHEN osa = 1 THEN price_sp END), 2) as min_sp,
            ROUND(MAX(CASE WHEN osa = 1 THEN price_sp END), 2) as max_sp,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
            COUNT(DISTINCT pincode) as total_pincodes,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN pincode END) as in_stock_pincodes
        FROM ${TABLE}
        WHERE web_pid = ?
          AND ${condition}
        GROUP BY DATE(crawled_on)
        ORDER BY date ASC
    `;

  const dataParams = [webPid, ...filterParams];
  return await query(sql, dataParams);
};

/**
 * Get discount vs OSA scatter plot data
 * @param {Object} params - Query parameters
 * @returns {Array} Scatter plot data points
 */
const getDiscountVsOsa = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  const sql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as discount_pct,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct
        FROM ${TABLE}
        WHERE ${condition}
        GROUP BY web_pid
        ORDER BY discount_pct DESC
        LIMIT 100
    `;

  return await query(sql, filterParams);
};

/**
 * Get discount stats (bucketing)
 * @param {Object} params - Query parameters
 * @returns {Array} Bucket stats
 */
const getDiscountStats = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  // Expression for discount percentage
  const discountExpr = `CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END`;

  // Expression for OSA percentage (per row/group)
  // Since we aggregate by discount bucket, we want AVG OSA of products IN that bucket.
  // First we need product-level stats, then bucket them.

  const sql = `
        SELECT 
            FLOOR(avg_discount / 10) * 10 as range_start,
            COUNT(*) as sku_count,
            ROUND(AVG(osa_pct), 2) as avg_osa
        FROM (
            SELECT 
                web_pid,
                AVG(${discountExpr}) as avg_discount,
                COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) as osa_pct
            FROM ${TABLE}
            WHERE ${condition}
            GROUP BY web_pid
        ) as subq
        GROUP BY range_start
        ORDER BY range_start ASC
    `;

  return await query(sql, filterParams);
};

module.exports = {
  getProductSummary,
  getTopGainers,
  getTopDecliners,
  getHighDiscountLowOsa,
  getProductTrend,
  getDiscountVsOsa,
  getDiscountStats
};
