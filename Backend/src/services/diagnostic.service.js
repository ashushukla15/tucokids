/**
 * Diagnostic Service
 * Business logic for detailed diagnostic table queries
 * Uses master_pdp_tuco table with full filter support
 */
const { query } = require('../config/db');
const config = require('../config');
const {
  buildAllFilters,
  buildPagination
} = require('../utils/query.util');

const TABLE = config.tables.master;

/**
 * Get diagnostic table data with comprehensive filters
 * @param {Object} params - Query parameters
 * @returns {Object} Table data with pagination
 */
const getDiagnosticTable = async (params) => {
  const {
    platformName,
    city,
    areaName,
    pincode,
    weekday,
    startDate,
    endDate,
    search,
    sortBy = 'crawled_on',
    order = 'desc',
    page = 1,
    limit = 20
  } = params;

  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const pagination = buildPagination(page, limit);

  // Build search condition
  let searchCondition = '1=1';
  const searchParams = [];
  if (search && search.trim()) {
    searchCondition = '(product_name LIKE ? OR web_pid LIKE ?)';
    searchParams.push(`%${search}%`, `%${search}%`);
  }

  // Allowed sort columns
  const allowedSortColumns = ['osa', 'price_sp', 'price_rp', 'crawled_on', 'product_name', 'platform_name', 'city', 'pincode'];
  const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'crawled_on';
  const safeOrder = order && order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  // Get total count
  const countSql = `
        SELECT COUNT(*) as total
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchCondition}
    `;

  const countParams = [...filterParams, ...searchParams];
  const countResult = await query(countSql, countParams);
  const total = countResult[0]?.total || 0;

  // Get data
  const sql = `
        SELECT 
            id,
            DATE(crawled_on) as crawled_date,
            crawled_on,
            Weekdays as weekday,
            web_pid,
            product_name,
            grammage,
            platform_name,
            city,
            area_name,
            pincode,
            pf_id,
            pf_name,
            osa,
            CASE WHEN osa = 1 THEN 'In Stock' ELSE 'Out of Stock' END as osa_status,
            osa_remark,
            IFNULL(aligned_price, 0) as aligned_price,
            IFNULL(price_rp, 0) as mrp,
            IFNULL(price_sp, 0) as selling_price,
            ROUND(CASE WHEN price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE 0 END, 2) as discount_pct,
            ROUND(CASE WHEN osa = 0 THEN IFNULL(price_rp, 0) - IFNULL(price_sp, 0) ELSE 0 END, 2) as gmv_loss,
            'Listed' as assortment
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchCondition}
        ORDER BY ${safeSort} ${safeOrder}
        ${pagination.clause}
    `;

  const dataParams = [...filterParams, ...searchParams, ...pagination.params];
  const data = await query(sql, dataParams);

  return {
    data,
    pagination: { page, limit, total }
  };
};

/**
 * Get diagnostic data for export (no pagination limit)
 * @param {Object} params - Query parameters
 * @returns {Array} All matching diagnostic data
 */
const getDiagnosticExport = async (params) => {
  const {
    platformName,
    city,
    areaName,
    pincode,
    weekday,
    startDate,
    endDate,
    search,
    sortBy = 'crawled_on',
    order = 'desc'
  } = params;

  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  let searchCondition = '1=1';
  const searchParams = [];
  if (search && search.trim()) {
    searchCondition = '(product_name LIKE ? OR web_pid LIKE ?)';
    searchParams.push(`%${search}%`, `%${search}%`);
  }

  const allowedSortColumns = ['osa', 'price_sp', 'price_rp', 'crawled_on', 'product_name'];
  const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'crawled_on';
  const safeOrder = order && order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const sql = `
        SELECT 
            DATE(crawled_on) as crawled_date,
            Weekdays as weekday,
            web_pid,
            product_name as sku_name,
            grammage,
            platform_name,
            city,
            area_name,
            pincode,
            pf_id,
            pf_name,
            CASE WHEN osa = 1 THEN 'In Stock' ELSE 'Out of Stock' END as status,
            osa_remark,
            IFNULL(aligned_price, 0) as aligned_price,
            IFNULL(price_rp, 0) as mrp,
            IFNULL(price_sp, 0) as selling_price,
            ROUND(CASE WHEN price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE 0 END, 2) as discount_pct,
            ROUND(CASE WHEN osa = 0 THEN IFNULL(price_rp, 0) - IFNULL(price_sp, 0) ELSE 0 END, 2) as gmv_loss,
            'Listed' as assortment,
            crawled_on as crawl_time
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchCondition}
        ORDER BY ${safeSort} ${safeOrder}
    `;

  const dataParams = [...filterParams, ...searchParams];
  return await query(sql, dataParams);
};

/**
 * Get summary statistics for diagnostic view
 * @param {Object} params - Query parameters
 * @returns {Object} Summary stats
 */
const getDiagnosticSummary = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  const sql = `
        SELECT 
            COUNT(DISTINCT web_pid) as total_products,
            COUNT(CASE WHEN osa = 1 THEN 1 END) as in_stock_count,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as oos_count,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as avg_osa_pct,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(price_rp, 0) - IFNULL(price_sp, 0) ELSE 0 END), 2) as total_gmv_loss,
            COUNT(DISTINCT city) as total_cities,
            COUNT(DISTINCT pincode) as total_pincodes
        FROM ${TABLE}
        WHERE ${condition}
    `;

  const result = await query(sql, filterParams);

  return result[0] || {
    total_products: 0,
    in_stock_count: 0,
    oos_count: 0,
    avg_osa_pct: 0,
    total_gmv_loss: 0,
    total_cities: 0,
    total_pincodes: 0
  };
};

/**
 * Get aggregated SKU diagnostic view 
 * Each row = SKU + Platform + City + Area + Pincode combination
 * Shows OSA%, Status, GMV Loss, Discount%, etc.
 * @param {Object} params - Query parameters
 * @returns {Object} Aggregated data with pagination
 */
const getSkuDiagnosticView = async (params) => {
  const {
    platformName,
    city,
    areaName,
    pincode,
    weekday,
    startDate,
    endDate,
    search,
    sortBy = 'gmv_loss',
    order = 'desc',
    page = 1,
    limit = 20
  } = params;

  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const pagination = buildPagination(page, limit);

  // Build search condition - search across multiple fields
  let searchCondition = '1=1';
  const searchParams = [];
  if (search && search.trim()) {
    searchCondition = '(product_name LIKE ? OR web_pid LIKE ? OR platform_name LIKE ? OR city LIKE ? OR area_name LIKE ? OR pincode LIKE ?)';
    const searchTerm = `%${search}%`;
    searchParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
  }

  // Allowed sort columns
  const allowedSortColumns = ['osa_pct', 'gmv_loss', 'discount_pct', 'product_name', 'platform_name', 'city', 'pincode', 'crawl_time'];
  const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'gmv_loss';
  const safeOrder = order && order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  // Get total count - count unique combinations
  const countSql = `
    SELECT COUNT(*) as total FROM (
      SELECT 1
      FROM ${TABLE}
      WHERE ${condition}
        AND ${searchCondition}
      GROUP BY web_pid, platform_name,city, area_name, pincode
    ) as subq
  `;

  const countParams = [...filterParams, ...searchParams];
  const countResult = await query(countSql, countParams);
  const total = countResult[0]?.total || 0;

  // Get aggregated data - one row per SKU + location combination
  const sql = `
    SELECT 
      web_pid,
      MAX(product_name) as sku_name,
      MAX(grammage) as grammage,
      platform_name,
      city,
      area_name,
      pincode,
      ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
      CASE 
        WHEN COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) >= 50 THEN 'In Stock'
        ELSE 'OOS'
      END as status,
      ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
      ROUND(AVG(CASE WHEN price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE 0 END), 2) as discount_pct,
      ROUND(AVG(IFNULL(aligned_price, 0)), 2) as avg_aligned_price,
      ROUND(AVG(IFNULL(price_rp, 0)), 2) as avg_mrp,
      ROUND(AVG(IFNULL(price_sp, 0)), 2) as avg_selling_price,
      'Listed' as assortment,
      MAX(ADDTIME(crawled_on, '05:30:00')) as crawl_time
    FROM ${TABLE}
    WHERE ${condition}
      AND ${searchCondition}
    GROUP BY web_pid, platform_name, city, area_name, pincode
    ORDER BY status ASC, ${safeSort} ${safeOrder}
    ${pagination.clause}
  `;

  const dataParams = [...filterParams, ...searchParams, ...pagination.params];
  const data = await query(sql, dataParams);

  return {
    data,
    pagination: { page, limit, total }
  };
};

/**
 * Export SKU diagnostic view as CSV
 * @param {Object} params - Query parameters
 * @returns {Array} All matching data for export
 */
const getSkuDiagnosticExport = async (params) => {
  const {
    platformName,
    city,
    areaName,
    pincode,
    weekday,
    startDate,
    endDate,
    search,
    sortBy = 'gmv_loss',
    order = 'desc'
  } = params;

  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);

  let searchCondition = '1=1';
  const searchParams = [];
  if (search && search.trim()) {
    searchCondition = '(product_name LIKE ? OR web_pid LIKE ? OR platform_name LIKE ? OR city LIKE ?)';
    const searchTerm = `%${search}%`;
    searchParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  const allowedSortColumns = ['osa_pct', 'gmv_loss', 'discount_pct', 'product_name'];
  const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'gmv_loss';
  const safeOrder = order && order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const sql = `
    SELECT 
      web_pid as sku_id,
      MAX(product_name) as sku_name,
      MAX(grammage) as grammage,
      platform_name,
      city,
      area_name,
      pincode,
      ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
      CASE 
        WHEN COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) >= 50 THEN 'In Stock'
        ELSE 'OOS'
      END as status,
      ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(price_rp, 0) - IFNULL(price_sp, 0) ELSE 0 END), 2) as gmv_loss,
      ROUND(AVG(CASE WHEN price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE 0 END), 2) as discount_pct,
      ROUND(AVG(IFNULL(aligned_price, 0)), 2) as avg_aligned_price,
      ROUND(AVG(IFNULL(price_rp, 0)), 2) as avg_mrp,
      ROUND(AVG(IFNULL(price_sp, 0)), 2) as avg_selling_price,
      'Listed' as assortment,
      MAX(crawled_on) as crawl_time
    FROM ${TABLE}
    WHERE ${condition}
      AND ${searchCondition}
    GROUP BY web_pid, platform_name, city, area_name, pincode
    ORDER BY status ASC, ${safeSort} ${safeOrder}
    LIMIT 10000
  `;

  const dataParams = [...filterParams, ...searchParams];
  return await query(sql, dataParams);
};

module.exports = {
  getDiagnosticTable,
  getDiagnosticExport,
  getDiagnosticSummary,
  getSkuDiagnosticView,
  getSkuDiagnosticExport
};

