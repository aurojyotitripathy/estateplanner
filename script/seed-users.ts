#!/usr/bin/env tsx
import 'dotenv/config';
import { createPool } from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

async function main() {
  const databaseUrl = process.env.DATABASE_URL || 'mysql://estateplanner:estateplanner_dev_password@localhost:3306/estateplanner';
  const url = new URL(databaseUrl);

  const pool = createPool({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
    waitForConnections: true,
    connectionLimit: 5,
  });

  const users = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@example.com',
      role: 'ADMIN',
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'customer@example.com',
      role: 'CUSTOMER',
    },
  ];

  const conn = await pool.getConnection();
  try {
    // Ensure better_auth_users table exists (simple compatible schema)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS better_auth_users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        activated TINYINT(1) DEFAULT 0,
        activation_token VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    for (const u of users) {
      // hash default password 'admin' for seeded users
      const pwd = process.env.SEED_DEFAULT_PASSWORD || 'admin';
      const hash = await bcrypt.hash(pwd, 10);
      // Insert or update users table
      await conn.query(
        `INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE email = VALUES(email), password_hash = VALUES(password_hash), updated_at = NOW()`,
        [u.id, u.email, hash]
      );

      // Insert or update user_profiles
      await conn.query(
        `INSERT INTO user_profiles (id, user_id, role, is_active, created_at, updated_at) VALUES (?, ?, ?, 1, NOW(), NOW()) ON DUPLICATE KEY UPDATE role = VALUES(role), is_active = 1, updated_at = NOW()`,
        [uuidv4(), u.id, u.role]
      );

      // Ensure better_auth_users row exists and is activated so email login works
      await conn.query(
        `INSERT INTO better_auth_users (id, email, password_hash, activated, created_at) VALUES (?, ?, ?, 1, NOW()) ON DUPLICATE KEY UPDATE activated = 1, password_hash = VALUES(password_hash)`,
        [u.id, u.email, hash]
      );

      console.log(`Upserted user ${u.email} as ${u.role}`);
    }
  } finally {
    conn.release();
    await pool.end();
  }

  console.log('Seeding complete. You can now login via email for the seeded users.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
