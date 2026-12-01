import 'dotenv/config';
import fs from 'node:fs/promises';
import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL no está configurada');
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false });
const schema = await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8');
await pool.query(schema);
await pool.end();
console.log('Migración de Huixin Motors completada.');
