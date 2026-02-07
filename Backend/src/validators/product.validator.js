/**
 * Product API Validators
 * Joi schemas for validating product-related requests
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

// Product summary validation
const summarySchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        sort_by: Joi.string()
            .valid('osa_pct', 'gmv_loss', 'avg_discount_pct', 'avg_sp', 'product_name')
            .default('gmv_loss'),
        order: Joi.string()
            .valid('asc', 'desc')
            .default('desc'),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        search: Joi.string().allow('').default('')
    })
};

// Top gainers/decliners validation
const topMoversSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        limit: Joi.number().integer().min(1).max(20).default(5)
    })
};

// Product trend validation
const trendSchema = {
    params: Joi.object({
        web_pid: Joi.string().required().messages({
            'any.required': 'web_pid is required'
        })
    }),
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// High discount low OSA validation
const highDiscountLowOsaSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        discount_threshold: Joi.number().min(0).max(100).default(20),
        osa_threshold: Joi.number().min(0).max(100).default(80),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20)
    })
};

// Discount vs OSA validation
const discountVsOsaSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

module.exports = {
    summarySchema,
    topMoversSchema,
    trendSchema,
    highDiscountLowOsaSchema,
    discountVsOsaSchema,
    filterSchema,
    dateRangeSchema
};
