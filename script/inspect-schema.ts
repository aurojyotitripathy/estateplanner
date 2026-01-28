import 'dotenv/config';
import mysql from 'mysql2/promise';

(async () => {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL not set');
  const url = new URL(process.env.DATABASE_URL);
  const conn = await mysql.createConnection({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
  });
  const [rows] = await conn.query('SHOW TABLES');
  console.log(rows);
  await conn.end();
})();