/**
 * Health Controller
 * Handles health check and system status endpoints
 */
const { testConnection } = require('../config/db');
const response = require('../utils/response.util');

/**
 * Health check endpoint
 * GET /api/health
 */
const healthCheck = async (req, res) => {
    const dbConnected = await testConnection();

    const health = {
        status: dbConnected ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        services: {
            database: dbConnected ? 'connected' : 'disconnected',
            api: 'running'
        },
        uptime: process.uptime(),
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
        }
    };

    const statusCode = dbConnected ? 200 : 503;
    return res.status(statusCode).json(health);
};

/**
 * Simple ping endpoint
 * GET /api/ping
 */
const ping = (req, res) => {
    return response.success(res, { pong: true }, 'Pong!');
};

module.exports = {
    healthCheck,
    ping
};
