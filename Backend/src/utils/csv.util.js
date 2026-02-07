/**
 * CSV Export Utility
 * Converts data arrays to CSV format for export
 */
const { Parser } = require('json2csv');

/**
 * Convert array of objects to CSV string
 * @param {Array} data - Array of objects to convert
 * @param {Array} fields - Optional field configuration
 * @returns {string} CSV string
 */
const arrayToCsv = (data, fields = null) => {
    if (!data || data.length === 0) {
        return '';
    }

    try {
        const opts = fields ? { fields } : {};
        const parser = new Parser(opts);
        return parser.parse(data);
    } catch (error) {
        console.error('CSV conversion error:', error.message);
        throw error;
    }
};

/**
 * Send CSV response
 * @param {Object} res - Express response object
 * @param {Array} data - Data to export
 * @param {string} filename - Download filename
 * @param {Array} fields - Optional field configuration
 */
const sendCsvResponse = (res, data, filename, fields = null) => {
    const csv = arrayToCsv(data, fields);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
};

/**
 * Define CSV field mappings for diagnostic export
 */
const diagnosticCsvFields = [
    { label: 'SKU Name', value: 'sku_name' },
    { label: 'Platform', value: 'platform_name' },
    { label: 'City', value: 'city' },
    { label: 'Area Name', value: 'area_name' },
    { label: 'Pincode', value: 'pincode' },
    { label: 'OSA %', value: 'osa_pct' },
    { label: 'Status', value: 'status' },
    { label: 'GMV Loss', value: 'gmv_loss' },
    { label: 'Discount %', value: 'avg_discount_pct' },
    { label: 'Assortment', value: 'assortment' },
    { label: 'Crawl Time', value: 'crawl_time' }
];

/**
 * Define CSV field mappings for product summary export
 */
const productSummaryCsvFields = [
    { label: 'Web PID', value: 'web_pid' },
    { label: 'Platform', value: 'platform_name' },
    { label: 'OSA %', value: 'osa_pct' },
    { label: 'Avg Selling Price', value: 'avg_sp' },
    { label: 'Min Selling Price', value: 'min_sp' },
    { label: 'Max Selling Price', value: 'max_sp' },
    { label: 'Avg Discount %', value: 'avg_discount_pct' },
    { label: 'GMV Loss', value: 'gmv_loss' },
    { label: 'Total Pincodes', value: 'total_pincodes' },
    { label: 'In Stock Pincodes', value: 'in_stock_pincodes' }
];

module.exports = {
    arrayToCsv,
    sendCsvResponse,
    diagnosticCsvFields,
    productSummaryCsvFields
};
