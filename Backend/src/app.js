/**
 * Express Application Setup
 * Configures Express with all middlewares and routes
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const config = require('./config');

// Create Express app
const app = express();

// Security middleware
app.use(helmet());

// Enable CORS for all origins (configure as needed for production)
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Compression middleware
app.use(compression());

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (simple)
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    });
    next();
});

// Mount API routes
app.use(config.api.prefix, routes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Corn Analytics Backend',
        version: '1.0.0',
        api: `${config.api.prefix}`,
        health: `${config.api.prefix}/health`,
        docs: `${config.api.prefix}/`
    });
});

// 404 handler for unmatched routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Route ${req.method} ${req.originalUrl} not found`
        }
    });
});

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
