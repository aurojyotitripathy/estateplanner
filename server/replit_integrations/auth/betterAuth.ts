import { pool } from "../../db";
import { randomBytes } from "crypto";
import { v4 as uuidv4 } from "uuid";
import { authStorage } from "./storage";
import { db } from "../../db";
import { userProfiles } from "@shared/schema";
import { sendActivationEmail } from "../../lib/mailer";

export async function ensureBetterAuthTable() {
  const createSql = `
    CREATE TABLE IF NOT EXISTS better_auth_users (
      id VARCHAR(36) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL
    ) ENGINE=InnoDB;
  `;
  const conn = await pool.getConnection();
  try {
    await conn.query(createSql);

    // Ensure expected columns exist (safe migration for older DBs)
    const ensureColumn = async (colName: string, colDef: string) => {
      const [rows] = await conn.query("SHOW COLUMNS FROM better_auth_users LIKE ?", [colName]);
      // @ts-ignore
      if (!rows || rows.length === 0) {
        await conn.query(`ALTER TABLE better_auth_users ADD COLUMN ${colDef}`);
      }
    };

    await ensureColumn('password_hash', "password_hash VARCHAR(255)");
    await ensureColumn('first_name', "first_name VARCHAR(100)");
    await ensureColumn('last_name', "last_name VARCHAR(100)");
    await ensureColumn('phone', "phone VARCHAR(30)");
    await ensureColumn('activated', "activated TINYINT(1) DEFAULT 0");
    await ensureColumn('activation_token', "activation_token VARCHAR(255)");
    await ensureColumn('created_at', "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
  } finally {
    conn.release();
  }
}

export async function createRegistration(email: string, password?: string, profile?: { firstName?: string; lastName?: string; phone?: string }) {
  const id = uuidv4();
  const token = randomBytes(24).toString("hex");
  const conn = await pool.getConnection();
  try {
    // Ensure expected columns exist before attempting inserts (defensive for older DBs)
    const ensureCols: Record<string,string> = {
      password_hash: "password_hash VARCHAR(255)",
      first_name: "first_name VARCHAR(100)",
      last_name: "last_name VARCHAR(100)",
      phone: "phone VARCHAR(30)",
      activated: "activated TINYINT(1) DEFAULT 0",
      activation_token: "activation_token VARCHAR(255)",
      created_at: "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
    };
    for (const [col, def] of Object.entries(ensureCols)) {
      const [rows] = await conn.query("SHOW COLUMNS FROM better_auth_users LIKE ?", [col]);
      // @ts-ignore
      if (!rows || rows.length === 0) {
        await conn.query(`ALTER TABLE better_auth_users ADD COLUMN ${def}`);
      }
    }
    if (password) {
      const bcrypt = await import("bcryptjs");
      const hash = await bcrypt.hash(password, 10);
      try {
        await conn.query(
          `INSERT INTO better_auth_users (id, email, password_hash, first_name, last_name, phone, activation_token) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), first_name = VALUES(first_name), last_name = VALUES(last_name), phone = VALUES(phone), activation_token = VALUES(activation_token)`,
          [id, email, hash, profile?.firstName || null, profile?.lastName || null, profile?.phone || null, token]
        );
      } catch (err: any) {
        // If columns are still missing for some reason, try a simpler insert and then alter table
        if (err?.code === 'ER_BAD_FIELD_ERROR') {
          await conn.query(`ALTER TABLE better_auth_users ADD COLUMN password_hash VARCHAR(255)`);
          await conn.query(
            `INSERT INTO better_auth_users (id, email, password_hash, first_name, last_name, phone, activation_token) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), first_name = VALUES(first_name), last_name = VALUES(last_name), phone = VALUES(phone), activation_token = VALUES(activation_token)`,
            [id, email, hash, profile?.firstName || null, profile?.lastName || null, profile?.phone || null, token]
          );
        } else {
          throw err;
        }
      }
    } else {
      try {
        await conn.query(
          `INSERT INTO better_auth_users (id, email, first_name, last_name, phone, activation_token) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE first_name = VALUES(first_name), last_name = VALUES(last_name), phone = VALUES(phone), activation_token = VALUES(activation_token)`,
          [id, email, profile?.firstName || null, profile?.lastName || null, profile?.phone || null, token]
        );
      } catch (err: any) {
        if (err?.code === 'ER_BAD_FIELD_ERROR') {
          // try adding missing text columns then retry
          await conn.query(`ALTER TABLE better_auth_users ADD COLUMN first_name VARCHAR(100)`);
          await conn.query(`ALTER TABLE better_auth_users ADD COLUMN last_name VARCHAR(100)`);
          await conn.query(`ALTER TABLE better_auth_users ADD COLUMN phone VARCHAR(30)`);
          await conn.query(
            `INSERT INTO better_auth_users (id, email, first_name, last_name, phone, activation_token) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE first_name = VALUES(first_name), last_name = VALUES(last_name), phone = VALUES(phone), activation_token = VALUES(activation_token)`,
            [id, email, profile?.firstName || null, profile?.lastName || null, profile?.phone || null, token]
          );
        } else {
          throw err;
        }
      }
    }
  } finally {
    conn.release();
  }
  return { id, token };
}

export async function activateUser(token: string) {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(`SELECT id, email FROM better_auth_users WHERE activation_token = ? LIMIT 1`, [token]);
    // @ts-ignore
    const user = rows[0];
    if (!user) return null;
    await conn.query(`UPDATE better_auth_users SET activated = 1, activation_token = NULL WHERE id = ?`, [user.id]);
    // Ensure auth user record in main users table and create user profile
    try {
      const [rows2] = await conn.query(`SELECT password_hash, first_name, last_name, phone FROM better_auth_users WHERE id = ? LIMIT 1`, [user.id]);
      // @ts-ignore
      const row2 = rows2[0] || {};
      // upsert into users table with first/last name
      await authStorage.upsertUser({ id: user.id, email: user.email, passwordHash: row2.password_hash, firstName: row2.first_name, lastName: row2.last_name } as any);
      try {
        await db.insert(userProfiles).values({ id: uuidv4(), userId: user.id, phone: row2.phone });
      } catch (err: any) {
        // ignore duplicate key errors
        if (err?.code && err.code !== "ER_DUP_ENTRY") throw err;
      }
    } catch (err) {
      // non-fatal
      console.warn('Failed to create app user/profile during activation', err);
    }
    return { id: user.id, email: user.email };
  } finally {
    conn.release();
  }
}

export async function findUserByEmail(email: string) {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(`SELECT id, email, activated FROM better_auth_users WHERE email = ? LIMIT 1`, [email]);

    console.log("findUserByEmail:", JSON.stringify(rows));
    // @ts-ignore
    return rows[0] || null;
  } finally {
    conn.release();
  }
}

export async function getUserById(id: string) {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(`SELECT id, email, activated FROM better_auth_users WHERE id = ? LIMIT 1`, [id]);
    console.log("findUserByEmail:", JSON.stringify(rows));
    // @ts-ignore
    return rows[0] || null;
  } finally {
    conn.release();
  }
}
