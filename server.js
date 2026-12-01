import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
const leads = [];
const { Pool } = pg;
const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false }) : null;
const vehicles = [
  { id: 'ant', name: 'Huixin-Ant', category: 'Urbanos compactos', range: 301, speed: 100, charge: 3, price: 'Desde $ 12.990', motor: '30 kW eléctrico', battery: '31.8 kWh Li-ion' },
  { id: 'baby-dragon', name: 'Baby Dragon', category: 'Urbanos compactos', range: 220, speed: 80, charge: 4, price: 'Desde $ 10.490', motor: '20 kW eléctrico', battery: '26.5 kWh Li-ion' },
  { id: 'cargo', name: 'Huixin Cargo', category: 'Utilitarios / carga', range: 270, speed: 90, charge: 4, price: 'Consultar precio', motor: '30 kW eléctrico', battery: '32 kWh Li-ion' },
  { id: 'family', name: 'Huixin Family', category: 'Familiares', range: 360, speed: 120, charge: 5, price: 'Consultar precio', motor: '50 kW eléctrico', battery: '45 kWh Li-ion' }
];

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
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
