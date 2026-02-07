/**
 * Platform API Validators
 * Joi schemas for validating platform-related requests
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

// Platform overview validation
const overviewSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// Platform comparison validation
const compareSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// OOS by platform validation
const oosByPlatformSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// GMV trend validation
const gmvTrendSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// OSA trend validation
const osaTrendSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

// Discount by platform validation
const discountByPlatformSchema = {
    query: Joi.object({
        ...filterSchema,
        ...dateRangeSchema
    })
};

module.exports = {
    overviewSchema,
    compareSchema,
    oosByPlatformSchema,
    gmvTrendSchema,
    osaTrendSchema,
    discountByPlatformSchema,
    filterSchema,
    dateRangeSchema
};
