const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrateDatabase() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'video_directory',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  try {
    console.log('Running database migration...');

    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS password VARCHAR(255),
      ADD COLUMN IF NOT EXISTS provider VARCHAR(50) DEFAULT 'EMAIL',
      ADD COLUMN IF NOT EXISTS usage_minutes DECIMAL(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS subscription_start_time DATETIME DEFAULT NULL
    `);

    await pool.query(`
      ALTER TABLE video_directory
      ADD COLUMN IF NOT EXISTS name VARCHAR(255) DEFAULT NULL
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS plans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        origin_limit INT NOT NULL DEFAULT 1
      )
    `);

    await pool.query(`
      INSERT IGNORE INTO plans (name, origin_limit) VALUES
        ('FREE', 1),
        ('BASIC', 3),
        ('PRO', 10)
    `);

    console.log('Migration completed');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pool.end();
  }
}

migrateDatabase();