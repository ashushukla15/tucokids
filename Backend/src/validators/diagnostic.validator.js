/**
 * Diagnostic API Validators
 * Joi schemas for validating diagnostic-related requests
 * Updated with full filter support
 */
const Joi = require('joi');

// Common date range schema
const dateRangeSchema = {
    start_date: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .required()
        .messages({
            'string.pattern.base': 'start_date must be in YYYY-MM-DD format',
            'any.required': 'start_date is required'
        }),
    end_date: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .required()
        .messages({
            'string.pattern.base': 'end_date must be in YYYY-MM-DD format',
            'any.required': 'end_date is required'
        })
};

// Common filter schema
const filterSchema = {
    platform_name: Joi.string().default('all'),
    city: Joi.string().default('all'),
    area_name: Joi.string().default('all'),
    pincode: Joi.alternatives().try(Joi.string(), Joi.number()).default('all'),
    weekday: Joi.string().default('all')
};

// Diagnostic table validation
const tableSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        search: Joi.string().allow('').default(''),
        sort_by: Joi.string()
            .valid('osa', 'price_sp', 'price_rp', 'crawled_on', 'product_name', 'platform_name', 'city', 'pincode')
            .default('crawled_on'),
        order: Joi.string()
            .valid('asc', 'desc')
            .default('desc'),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20)
    })
};

// Diagnostic export validation
const exportSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        search: Joi.string().allow('').default(''),
        sort_by: Joi.string()
            .valid('osa', 'price_sp', 'price_rp', 'crawled_on', 'product_name')
            .default('crawled_on'),
        order: Joi.string()
            .valid('asc', 'desc')
            .default('desc')
    })
};

// Diagnostic summary validation
const summarySchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

module.exports = {
    tableSchema,
    exportSchema,
    summarySchema,
    filterSchema,
    dateRangeSchema
};
