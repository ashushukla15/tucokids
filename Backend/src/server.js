/**
 * Server Entry Point
 * Starts the Express server with database connection test
 */
require('dotenv').config();

const app = require('./app');
const { testConnection } = require('./config/db');
const config = require('./config');

const PORT = config.port;

// Start server
const startServer = async () => {
    try {
        // Test database connection before starting
        console.log('🔄 Testing database connection...');
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.warn('⚠️  Database connection failed. Server will start but DB queries may fail.');
        }

        // Start HTTP server
        app.listen(PORT, () => {
            console.log('');
            console.log('🚀 Corn Analytics Backend Started');
            console.log('================================');
            console.log(`📍 Environment: ${config.env}`);
            console.log(`🌐 Server:      http://localhost:${PORT}`);
            console.log(`📡 API:         http://localhost:${PORT}${config.api.prefix}`);
            console.log(`❤️  Health:      http://localhost:${PORT}${config.api.prefix}/health`);
            console.log('================================');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    process.exit(0);
});

// Start the server
startServer();
