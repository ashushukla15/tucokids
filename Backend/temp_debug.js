const { query } = require('./src/config/db');

async function run() {
    const table = 'master_pdp_plucck';
    const targetDate = '2026-01-30';

    const sql = `
    WITH daily_osa AS (
        SELECT
            DATE(ADDTIME(crawled_on, '05:30:00'))                            AS crawl_date,
            DAYOFWEEK(ADDTIME(crawled_on, '05:30:00'))                       AS dow_num,
            Weekdays                                                         AS dow_name,
            web_pid,
            product_name,
            platform_name,
            SUM(osa)                                                         AS available_crawls,
            ROUND(SUM(osa) / COUNT(*) * 100, 2)                              AS osa_pct,
            ROUND(SUM(gmv_loss), 2)                                          AS total_gmv_loss
        FROM ${table}
        WHERE 1=1
          AND DATE(ADDTIME(crawled_on, '05:30:00')) <= ?
        GROUP BY
            DATE(ADDTIME(crawled_on, '05:30:00')), 
            DAYOFWEEK(ADDTIME(crawled_on, '05:30:00')), 
            Weekdays,
            web_pid, product_name, platform_name
    ),
    ranked AS (
        SELECT
            *,
            ROW_NUMBER() OVER (
                PARTITION BY web_pid, platform_name, dow_num
                ORDER BY crawl_date DESC
            ) AS rn
        FROM daily_osa
    ),
    current_period AS (
        SELECT * 
        FROM ranked 
        WHERE rn = 1
          AND crawl_date = ?
    ),
    previous_period AS (
        SELECT * 
        FROM ranked 
        WHERE rn = 2
    ),
    deltas AS (
        SELECT
            c.web_pid,
            c.product_name,
            c.platform_name,
            p.crawl_date                                                     AS prev_crawl_date,
            c.crawl_date                                                     AS curr_crawl_date,
            p.osa_pct                                                        AS prev_osa_pct,
            c.osa_pct                                                        AS curr_osa_pct,
            ROUND(c.osa_pct - p.osa_pct, 2)                                  AS delta_pct
        FROM current_period c
        INNER JOIN previous_period p
            ON  c.web_pid       = p.web_pid
            AND c.platform_name = p.platform_name
            AND c.dow_num       = p.dow_num
    )
    SELECT *
    FROM deltas
    ORDER BY delta_pct DESC
    LIMIT 5;
  `;

    try {
        const res = await query(sql, [targetDate, targetDate]);
        console.log('Result Count:', res.length);
        console.log('First Row:', res[0]);
    } catch (e) {
        console.error(e);
    }
}

run().then(() => process.exit());
