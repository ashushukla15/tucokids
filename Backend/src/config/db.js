// /**
//  * Database Configuration
//  * MySQL connection pool using mysql2 with promise wrapper
//  */
// const mysql = require('mysql2/promise');
// require('dotenv').config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
//   waitForConnections: true,
//   queueLimit: 0,
//   enableKeepAlive: true,
//   keepAliveInitialDelay: 0
// });

// /**
//  * Execute a query with parameters
//  * Using pool.query instead of pool.execute for flexible parameter handling
//  * with dynamically constructed SQL (LIMIT ?, ORDER BY, etc.)
//  * @param {string} sql - SQL query string
//  * @param {Array} params - Query parameters
//  * @returns {Promise<Array>} Query results
//  */
// const query = async (sql, params = []) => {
//   try {
//     const [results] = await pool.query(sql, params);
//     return results;
//   } catch (error) {
//     console.error('Database query error:', error.message);
//     throw error;
//   }
// };

// /**
//  * Get a connection from the pool for transactions
//  * @returns {Promise<Connection>} Database connection
//  */
// const getConnection = async () => {
//   return await pool.getConnection();
// };

// /**
//  * Test database connection
//  * @returns {Promise<boolean>} Connection status
//  */
// const testConnection = async () => {
//   try {
//     const connection = await pool.getConnection();
//     await connection.ping();
//     connection.release();
//     console.log('✅ Database connection established successfully');
//     return true;
//   } catch (error) {
//     console.error('❌ Database connection failed:', error.message);
//     return false;
//   }
// };

// module.exports = {
//   pool,
//   query,
//   getConnection,
//   testConnection
// };




/**
 * Database Configuration
 * MySQL connection pool using mysql2/promise
 * Hardened for Render (ECONNRESET-safe)
 */

const mysql = require('mysql2/promise');

// Load .env ONLY in local/dev
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

// ==============================
// CREATE CONNECTION POOL
// ==============================
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // 🔴 CRITICAL for Render free tier
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 3),
  queueLimit: 0,

  // 🔴 Prevent idle socket drops
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,

  // 🔴 Avoid hanging dead connections
  connectTimeout: 10000
});

// ==============================
// SAFE QUERY HELPER (RETRY ONCE)
// ==============================
const query = async (sql, params = []) => {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (err) {
    console.error('❌ Database query error:', err.code, err.message);

    // 🔁 Retry once on Render/MySQL socket reset
    if (err.code === 'ECONNRESET' || err.fatal) {
      console.warn('🔁 Retrying DB query once due to connection reset...');
      const [rows] = await pool.query(sql, params);
      return rows;
    }

    throw err;
  }
};

// ==============================
// TRANSACTION CONNECTION
// ==============================
const getConnection = async () => {
  return await pool.getConnection();
};

// ==============================
// HEALTH CHECK (used on startup)
// ==============================
const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('✅ Database connection established successfully');
    return true;
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    return false;
  }
};

// ==============================
// EXPORTS
// ==============================
module.exports = {
  pool,
  query,
  getConnection,
  testConnection
};
