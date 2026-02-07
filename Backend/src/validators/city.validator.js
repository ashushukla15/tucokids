/**
 * City API Validators
 * Joi schemas for validating city-related requests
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

// City top movers validation
const cityTopMoversSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        limit: Joi.number().integer().min(1).max(20).default(5)
    })
};

// City summary validation
const citySummarySchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20)
    })
};

// SKU city data validation
const skuCityDataSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema,
        search: Joi.string().allow('').default(''),
        sort_by: Joi.string()
            .valid('osa_pct', 'gmv_loss', 'avg_discount_pct', 'avg_sp', 'product_name')
            .default('gmv_loss'),
        order: Joi.string()
            .valid('asc', 'desc')
            .default('desc'),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20)
    })
};

// City list validation
const cityListSchema = {
    query: Joi.object({})
};

module.exports = {
    cityTopMoversSchema,
    citySummarySchema,
    skuCityDataSchema,
    cityListSchema,
    filterSchema,
    dateRangeSchema
};
