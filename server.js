import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID, randomBytes, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
const leads = [];
const { Pool } = pg;
const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false }) : null;
const sessions = new Map();
const vehicles = [
  { id: 'ant', name: 'Huixin-Ant', category: 'Urbanos compactos', range: 301, speed: 100, charge: 3, price: 'Desde $ 12.990', motor: '30 kW eléctrico', battery: '31.8 kWh Li-ion' },
  { id: 'baby-dragon', name: 'Baby Dragon', category: 'Urbanos compactos', range: 220, speed: 80, charge: 4, price: 'Desde $ 10.490', motor: '20 kW eléctrico', battery: '26.5 kWh Li-ion' },
  { id: 'cargo', name: 'Huixin Cargo', category: 'Utilitarios / carga', range: 270, speed: 90, charge: 4, price: 'Consultar precio', motor: '30 kW eléctrico', battery: '32 kWh Li-ion' },
  { id: 'family', name: 'Huixin Family', category: 'Familiares', range: 360, speed: 120, charge: 5, price: 'Consultar precio', motor: '50 kW eléctrico', battery: '45 kWh Li-ion' }
];

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
function secureEqual(left = '', right = '') { const a = Buffer.from(left); const b = Buffer.from(right); return a.length === b.length && timingSafeEqual(a, b); }
function requireAdmin(req, res, next) { const token = req.headers.authorization?.replace('Bearer ', ''); const session = token && sessions.get(token); if (!session || session.expiresAt < Date.now()) return res.status(401).json({ error: 'Sesión administrativa inválida o expirada' }); next(); }
app.post('/api/admin/login', (req, res) => { const { username, password } = req.body; if (!secureEqual(username, process.env.ADMIN_USER || 'admin') || !secureEqual(password, process.env.ADMIN_PASSWORD || 'change-me')) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' }); const token = randomBytes(32).toString('hex'); sessions.set(token, { expiresAt: Date.now() + 8 * 60 * 60 * 1000 }); res.json({ token, expiresIn: 28800 }); });
app.get('/api/admin/vehicles', requireAdmin, async (_req, res) => { const result = pool ? await pool.query('SELECT id, name, category, range_km AS range, max_speed_kmh AS speed, charge_hours AS charge, price, motor, battery FROM vehicles ORDER BY name') : { rows: vehicles }; res.json({ data: result.rows }); });
app.post('/api/admin/vehicles', requireAdmin, async (req, res) => { const { id, name, category, range, speed, charge, price, motor, battery } = req.body; if (!id || !name || !category || !range || !speed || !charge || !price || !motor || !battery) return res.status(400).json({ error: 'Todos los campos del modelo son obligatorios' }); const vehicle = { id, name, category, range: Number(range), speed: Number(speed), charge: Number(charge), price, motor, battery }; if (pool) await pool.query('INSERT INTO vehicles (id, name, category, range_km, max_speed_kmh, charge_hours, price, motor, battery) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id, name, category, range, speed, charge, price, motor, battery]); else vehicles.push(vehicle); res.status(201).json({ data: vehicle }); });
app.put('/api/admin/vehicles/:id', requireAdmin, async (req, res) => { const { name, category, range, speed, charge, price, motor, battery } = req.body; if (!name || !category || !range || !speed || !charge || !price || !motor || !battery) return res.status(400).json({ error: 'Todos los campos del modelo son obligatorios' }); if (pool) { const result = await pool.query('UPDATE vehicles SET name=$1, category=$2, range_km=$3, max_speed_kmh=$4, charge_hours=$5, price=$6, motor=$7, battery=$8 WHERE id=$9 RETURNING id, name, category, range_km AS range, max_speed_kmh AS speed, charge_hours AS charge, price, motor, battery', [name, category, range, speed, charge, price, motor, battery, req.params.id]); if (!result.rowCount) return res.status(404).json({ error: 'Modelo no encontrado' }); return res.json({ data: result.rows[0] }); } const vehicle = vehicles.find((item) => item.id === req.params.id); if (!vehicle) return res.status(404).json({ error: 'Modelo no encontrado' }); Object.assign(vehicle, { name, category, range: Number(range), speed: Number(speed), charge: Number(charge), price, motor, battery }); res.json({ data: vehicle }); });
app.delete('/api/admin/vehicles/:id', requireAdmin, async (req, res) => { if (pool) { const result = await pool.query('DELETE FROM vehicles WHERE id = $1', [req.params.id]); if (!result.rowCount) return res.status(404).json({ error: 'Modelo no encontrado' }); } else { const index = vehicles.findIndex((vehicle) => vehicle.id === req.params.id); if (index < 0) return res.status(404).json({ error: 'Modelo no encontrado' }); vehicles.splice(index, 1); } res.status(204).end(); });
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'huixin-motors-api' }));
app.get('/api/vehicles', async (req, res) => {
  const category = req.query.category;
  if (pool) {
    const query = category ? 'SELECT id, name, category, range_km AS range, max_speed_kmh AS speed, charge_hours AS charge, price, motor, battery FROM vehicles WHERE category = $1 ORDER BY name' : 'SELECT id, name, category, range_km AS range, max_speed_kmh AS speed, charge_hours AS charge, price, motor, battery FROM vehicles ORDER BY name';
    const result = await pool.query(query, category ? [category] : []);
    return res.json({ data: result.rows, total: result.rowCount });
  }
  const data = category ? vehicles.filter((vehicle) => vehicle.category === category) : vehicles;
  res.json({ data, total: data.length });
});
app.get('/api/vehicles/:id', async (req, res) => {
  if (pool) {
    const result = await pool.query('SELECT id, name, category, range_km AS range, max_speed_kmh AS speed, charge_hours AS charge, price, motor, battery FROM vehicles WHERE id = $1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Vehículo no encontrado' });
    return res.json({ data: result.rows[0] });
  }
  const vehicle = vehicles.find((item) => item.id === req.params.id);
  if (!vehicle) return res.status(404).json({ error: 'Vehículo no encontrado' });
  res.json({ data: vehicle });
});
app.post('/api/leads', async (req, res) => {
  const { name, phone, city, model, message = '' } = req.body;
  if (!name || !phone || !city || !model) return res.status(400).json({ error: 'Nombre, teléfono, ciudad y modelo son obligatorios' });
  const lead = { id: randomUUID(), name, phone, city, model, message, createdAt: new Date().toISOString() };
  if (pool) {
    await pool.query('INSERT INTO leads (id, name, phone, city, model, message) VALUES ($1, $2, $3, $4, $5, $6)', [lead.id, name, phone, city, model, message]);
    return res.status(201).json({ message: 'Solicitud recibida', data: lead });
  }
  leads.push(lead);
  console.log(`[lead] ${lead.name} · ${lead.phone} · ${lead.model}`);
  res.status(201).json({ message: 'Solicitud recibida', data: lead });
});
app.listen(port, '0.0.0.0', () => console.log(`Huixin Motors API disponible en http://localhost:${port}`));
