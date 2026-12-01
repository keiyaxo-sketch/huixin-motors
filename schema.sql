CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  range_km INTEGER NOT NULL,
  max_speed_kmh INTEGER NOT NULL,
  charge_hours NUMERIC(4,1) NOT NULL,
  price TEXT NOT NULL,
  motor TEXT NOT NULL,
  battery TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  model TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);

INSERT INTO vehicles (id, name, category, range_km, max_speed_kmh, charge_hours, price, motor, battery)
VALUES
  ('ant', 'Huixin-Ant', 'Urbanos compactos', 301, 100, 3, 'Desde $ 12.990', '30 kW eléctrico', '31.8 kWh Li-ion'),
  ('baby-dragon', 'Baby Dragon', 'Urbanos compactos', 220, 80, 4, 'Desde $ 10.490', '20 kW eléctrico', '26.5 kWh Li-ion'),
  ('cargo', 'Huixin Cargo', 'Utilitarios / carga', 270, 90, 4, 'Consultar precio', '30 kW eléctrico', '32 kWh Li-ion'),
  ('family', 'Huixin Family', 'Familiares', 360, 120, 5, 'Consultar precio', '50 kW eléctrico', '45 kWh Li-ion')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, price = EXCLUDED.price;
