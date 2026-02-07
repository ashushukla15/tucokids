/**
 * City Service
 * Business logic for city-level analytics queries
 * Uses master_pdp_live table with full filter support
 */
const { query } = require('../config/db');
const config = require('../config');
const {
  buildAllFilters,
  buildPagination
} = require('../utils/query.util');

const TABLE = config.tables.master;

/**
 * Get top OSA gainers by city
 * @param {Object} params - Query parameters
 * @returns {Array} Top gainers
 */
const getTopGainersByCity = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate, limit = 5 } = params;

  // Calculate Previous Period (Week-over-Week shift)
  const start = new Date(startDate);
  const end = new Date(endDate);

  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 7);
  const prevStartDate = prevStart.toISOString().split('T')[0];

  const prevEnd = new Date(end);
  prevEnd.setDate(prevEnd.getDate() - 7);
  const prevEndDate = prevEnd.toISOString().split('T')[0];

  const baseFilters = { platformName, city, areaName, pincode, weekday };

  // Current period (Full Selection)
  const currentFilters = { ...baseFilters, startDate, endDate };
  const { condition: currCondition, params: currParams } = buildAllFilters(currentFilters);

  const currentSql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            MAX(platform_name) as platform_name,
            MAX(city) as city,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as current_osa
        FROM ${TABLE}
        WHERE ${currCondition}
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        GROUP BY web_pid
    `;

  const currentData = await query(currentSql, currParams);

  // Previous period (Shifted -7 days)
  const prevFilters = { ...baseFilters, startDate: prevStartDate, endDate: prevEndDate };
  const { condition: prevCondition, params: prevParams } = buildAllFilters(prevFilters);

  const prevSql = `
        SELECT 
            web_pid,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as prev_osa
        FROM ${TABLE}
        WHERE ${prevCondition}
        GROUP BY web_pid
    `;

  const prevData = await query(prevSql, prevParams);

  const prevMap = {};
  prevData.forEach(row => {
    prevMap[row.web_pid] = row.prev_osa;
  });

  const results = currentData.map(row => {
    const prev_osa = prevMap[row.web_pid] || 0;
    return {
      web_pid: row.web_pid,
      product_name: row.product_name,
      platform_name: row.platform_name,
      city: row.city,
      current_osa: row.current_osa,
      prev_osa: prev_osa,
      osa_change: Math.round((row.current_osa - prev_osa) * 100) / 100
    };
  }).filter(row => row.osa_change > 0)
    .sort((a, b) => b.osa_change - a.osa_change)
    .slice(0, limit);

  return results;
};

/**
 * Get top OSA decliners by city
 * @param {Object} params - Query parameters
 * @returns {Array} Top decliners
 */
const getTopDeclinersByCity = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate, limit = 5 } = params;

  // Calculate Previous Period (Week-over-Week shift)
  const start = new Date(startDate);
  const end = new Date(endDate);

  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 7);
  const prevStartDate = prevStart.toISOString().split('T')[0];

  const prevEnd = new Date(end);
  prevEnd.setDate(prevEnd.getDate() - 7);
  const prevEndDate = prevEnd.toISOString().split('T')[0];

  const baseFilters = { platformName, city, areaName, pincode, weekday };

  // Current period (Full Selection)
  const currentFilters = { ...baseFilters, startDate, endDate };
  const { condition: currCondition, params: currParams } = buildAllFilters(currentFilters);

  const currentSql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            MAX(platform_name) as platform_name,
            MAX(city) as city,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as current_osa
        FROM ${TABLE}
        WHERE ${currCondition}
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        GROUP BY web_pid
    `;

  const currentData = await query(currentSql, currParams);

  // Previous period (Shifted -7 days)
  const prevFilters = { ...baseFilters, startDate: prevStartDate, endDate: prevEndDate };
  const { condition: prevCondition, params: prevParams } = buildAllFilters(prevFilters);

  const prevSql = `
        SELECT 
            web_pid,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as prev_osa
        FROM ${TABLE}
        WHERE ${prevCondition}
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        GROUP BY web_pid
    `;

  const prevData = await query(prevSql, prevParams);

  const prevMap = {};
  prevData.forEach(row => {
    prevMap[row.web_pid] = row.prev_osa;
  });

  const results = currentData.map(row => {
    const prev_osa = prevMap[row.web_pid] || 0;
    return {
      web_pid: row.web_pid,
      product_name: row.product_name,
      platform_name: row.platform_name,
      city: row.city,
      current_osa: row.current_osa,
      prev_osa: prev_osa,
      osa_change: Math.round((row.current_osa - prev_osa) * 100) / 100
    };
  }).filter(row => row.osa_change < 0)
    .sort((a, b) => a.osa_change - b.osa_change)
    .slice(0, limit);

  return results;
};

/**
 * Get city-wise summary
 * @param {Object} params - Query parameters
 * @returns {Object} City summary with pagination
 */
const getCitySummary = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate, page, limit } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const pagination = buildPagination(page, limit);

  // Get count
  const countSql = `
        SELECT COUNT(DISTINCT city) as total
        FROM ${TABLE}
        WHERE ${condition}
          AND city IS NOT NULL AND city != ''
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
    `;
  const countResult = await query(countSql, filterParams);
  const total = countResult[0]?.total || 0;

  // Get data
  const sql = `
        SELECT 
            city,
            COUNT(DISTINCT web_pid) as total_skus,
            COUNT(DISTINCT CASE WHEN osa = 1 THEN web_pid END) as in_stock_skus,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            COUNT(CASE WHEN osa = 0 THEN 1 END) as oos_instances,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct
        FROM ${TABLE}
        WHERE ${condition}
          AND city IS NOT NULL AND city != ''
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        GROUP BY city
        ORDER BY gmv_loss DESC
        ${pagination.clause}
    `;

  const dataParams = [...filterParams, ...pagination.params];
  const data = await query(sql, dataParams);

  return {
    data,
    pagination: { page, limit, total }
  };
};

/**
 * Get available cities list
 * @returns {Array} City list
 */
const getAvailableCities = async () => {
  const sql = `
        SELECT DISTINCT city
        FROM ${TABLE}
        WHERE city IS NOT NULL AND city != ''
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        ORDER BY city ASC
    `;
  const results = await query(sql);
  return results.map(r => r.city);
};

/**
 * Get SKU data by city
 * @param {Object} params - Query parameters
 * @returns {Object} SKU city data with pagination
 */
const getSkuCityData = async (params) => {
  const { platformName, city, areaName, pincode, weekday, startDate, endDate, page, limit, search } = params;
  const filters = { platformName, city, areaName, pincode, weekday, startDate, endDate };
  const { condition, params: filterParams } = buildAllFilters(filters);
  const pagination = buildPagination(page, limit);

  let searchCondition = '1=1';
  const searchParams = [];
  if (search && search.trim()) {
    searchCondition = '(product_name LIKE ? OR web_pid LIKE ?)';
    searchParams.push(`%${search}%`, `%${search}%`);
  }

  // Get count
  const countSql = `
        SELECT COUNT(DISTINCT CONCAT(web_pid, '-', city)) as total
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchCondition}
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
    `;
  const countParams = [...filterParams, ...searchParams];
  const countResult = await query(countSql, countParams);
  const total = countResult[0]?.total || 0;

  // Get data
  const sql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            MAX(grammage) as grammage,
            city,
            MAX(platform_name) as platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            ROUND(AVG(IFNULL(price_sp, 0)), 2) as avg_sp,
            ROUND(AVG(IFNULL(price_rp, 0)), 2) as mrp,
            ROUND(AVG(CASE WHEN osa = 1 AND price_rp > 0 THEN ((price_rp - IFNULL(price_sp, price_rp)) / price_rp) * 100 ELSE NULL END), 2) as avg_discount_pct,
            ROUND(SUM(CASE WHEN osa = 0 THEN IFNULL(aligned_price, 0) * 3 ELSE 0 END), 2) as gmv_loss,
            'Listed' as assortment
        FROM ${TABLE}
        WHERE ${condition}
          AND ${searchCondition}
          AND Weekdays IN ('Monday', 'Wednesday', 'Friday')
        GROUP BY web_pid, city
        ORDER BY gmv_loss DESC
        ${pagination.clause}
    `;

  const dataParams = [...filterParams, ...searchParams, ...pagination.params];
  const data = await query(sql, dataParams);

  return {
    data,
    pagination: { page, limit, total }
  };
};

module.exports = {
  getTopGainersByCity,
  getTopDeclinersByCity,
  getCitySummary,
  getAvailableCities,
  getSkuCityData
};
