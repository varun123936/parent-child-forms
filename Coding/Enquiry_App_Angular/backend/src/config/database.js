const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

let pool = null;

function getDbConfig() {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'enquiry_management_db'
  };
}

function isEnabled(value, fallback = false) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

async function initializeDatabase() {
  const dbConfig = getDbConfig();
  const shouldCreateDatabase = isEnabled(process.env.DB_CREATE_DATABASE, false);
  const shouldAutoSetupSchema = isEnabled(process.env.DB_AUTO_SETUP, false);

  if (shouldCreateDatabase) {
    const bootstrapConnection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    await bootstrapConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConnection.end();
  }

  pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
    dateStrings: true
  });

  // Validate connection first.
  await pool.query('SELECT 1');

  if (shouldAutoSetupSchema) {
    const schemaPath = path.resolve(__dirname, '../../sql/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
  }
}

function getPool() {
  if (!pool) {
    throw new Error('Database pool has not been initialized.');
  }
  return pool;
}

module.exports = {
  initializeDatabase,
  getPool
};
