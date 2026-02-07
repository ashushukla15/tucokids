// NEW getTopMovers function - replace the old one

/**
 * Get top OSA movers (gainers or decliners)
 * Compares current week (Mon/Wed/Fri in date range) with previous week (same days)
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

    // Params: filterParams (for current week), startDate, endDate, filterParams (for previous week), prevStartDate, prevEndDate, limit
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

// NEW getHighDiscountLowOsa function - replace the old one

/**
 * Get products with high discount but low OSA
 * Groups by web_pid only (no city/area/pincode grouping)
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

    // Only use platform and weekday filters, NO city/area/pincode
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

    // Get data
    const sql = `
        SELECT 
            web_pid,
            MAX(product_name) as product_name,
            MAX(platform_name) as platform_name,
            ROUND(COUNT(CASE WHEN osa = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as osa_pct,
            ROUND(AVG(IFNULL(price_rp, 0)), 2) as avg_mrp,
            ROUND(AVG(IFNULL(price_sp, 0)), 2) as avg_sp,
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

    return {
        data,
        pagination: { page, limit, total }
    };
};
