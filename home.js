const vehicles = [
  {id:'ant',name:'Huixin-Ant',category:'Urbanos compactos',tag:'Más vendido',image:'https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=900&q=85',range:301,speed:100,charge:3,price:'Desde $ 12.990',motor:'30 kW eléctrico',battery:'31.8 kWh Li-ion',dimensions:'3.35 × 1.50 × 1.61 m',passengers:'4 pasajeros',brakes:'Disco delantero / tambor trasero',description:'Compacto por fuera, enorme en posibilidades. El compañero ideal para moverte por la ciudad con agilidad y estilo.'},
  {id:'baby-dragon',name:'Baby Dragon',category:'Urbanos compactos',tag:'Disponible',image:'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=900&q=85',range:220,speed:80,charge:4,price:'Desde $ 10.490',motor:'20 kW eléctrico',battery:'26.5 kWh Li-ion',dimensions:'3.05 × 1.49 × 1.61 m',passengers:'4 pasajeros',brakes:'Disco delantero / tambor trasero',description:'Pequeño, práctico y sorprendentemente capaz. Diseñado para hacer cada trayecto urbano más simple.'},
  {id:'cargo',name:'Huixin Cargo',category:'Utilitarios / carga',tag:'Disponible',image:'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=900&q=85',range:270,speed:90,charge:4,price:'Consultar precio',motor:'30 kW eléctrico',battery:'32 kWh Li-ion',dimensions:'3.80 × 1.52 × 1.80 m',passengers:'2 pasajeros',brakes:'Disco hidráulico',description:'La solución eficiente para tu negocio. Más capacidad de carga, cero emisiones y un costo operativo mínimo.'},
  {id:'family',name:'Huixin Family',category:'Familiares',tag:'Próximamente',image:'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=85',range:360,speed:120,charge:5,price:'Consultar precio',motor:'50 kW eléctrico',battery:'45 kWh Li-ion',dimensions:'4.20 × 1.72 × 1.60 m',passengers:'5 pasajeros',brakes:'Disco en las 4 ruedas',description:'Espacio para todos, tecnología para el futuro. La opción familiar que combina confort, seguridad y eficiencia.'}
];

const $ = (selector) => document.querySelector(selector);
const vehicleGrid = $('#vehicleGrid');
const filters = $('#filters');
const categories = ['Todos', ...new Set(vehicles.map((vehicle) => vehicle.category))];

function renderFilters() {
  filters.innerHTML = categories.map((category, index) => `<button class="filter-btn ${index === 0 ? 'active' : ''}" data-category="${category}" role="tab">${category}</button>`).join('');
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('.filter-btn');
    if (!button) return;
    document.querySelectorAll('.filter-btn').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    renderVehicles(button.dataset.category);
  });
}

function renderVehicles(category = 'Todos') {
  const visibleVehicles = category === 'Todos' ? vehicles : vehicles.filter((vehicle) => vehicle.category === category);
  vehicleGrid.innerHTML = visibleVehicles.map((vehicle) => `<article class="vehicle-card"><div class="vehicle-img"><img src="${vehicle.image}" alt="${vehicle.name}" loading="lazy"><span class="tag">${vehicle.tag}</span></div><div class="card-body"><h3>${vehicle.name}</h3><div class="category">${vehicle.category}</div><div class="metrics"><div><strong>${vehicle.range} km</strong><small>Autonomía</small></div><div><strong>${vehicle.speed} km/h</strong><small>Vel. máxima</small></div><div><strong>${vehicle.charge} hrs</strong><small>Carga</small></div></div><div class="card-footer"><span class="price">${vehicle.price}</span><a class="card-link" href="#" data-vehicle="${vehicle.id}">Ver ficha técnica ↗</a></div></div></article>`).join('');
  vehicleGrid.querySelectorAll('[data-vehicle]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); openModal(link.dataset.vehicle); }));
}

function openModal(id) {
  const vehicle = vehicles.find((item) => item.id === id);
  if (!vehicle) return;
  $('#modalImage').src = vehicle.image;
  $('#modalImage').alt = vehicle.name;
  $('#modalTitle').textContent = vehicle.name;
  $('#modalTag').textContent = vehicle.tag;
  $('#modalDescription').textContent = vehicle.description;
  $('#modalSpecs').innerHTML = [['Motor', vehicle.motor], ['Batería', vehicle.battery], ['Dimensiones', vehicle.dimensions], ['Capacidad', vehicle.passengers], ['Frenos', vehicle.brakes], ['Autonomía', `${vehicle.range} km`]].map(([label, value]) => `<div><strong>${label}</strong><small>${value}</small></div>`).join('');
  $('#modalQuote').onclick = () => { $('#modelSelect').value = vehicle.name; closeModal(); };
  $('#vehicleModal').classList.add('open');
  $('#vehicleModal').setAttribute('aria-hidden', 'false');
}
function closeModal() { $('#vehicleModal').classList.remove('open'); $('#vehicleModal').setAttribute('aria-hidden', 'true'); }

function updateSavings() {
  const value = Number($('#calcInput').value) || 0;
  const mode = $('.calc-tab.active').dataset.calc;
  const monthlyFuelCost = mode === 'km' ? value * 30 * 0.09 * 8.7 : value * 4.33;
  const savings = Math.max(0, Math.round(monthlyFuelCost * 0.72));
  $('#monthlySavings').textContent = `Bs. ${savings.toLocaleString('es-BO')}`;
  $('#annualSavings').textContent = `Bs. ${(savings * 12).toLocaleString('es-BO')}`;
}

renderFilters(); renderVehicles();
vehicles.forEach((vehicle) => { $('#modelSelect').insertAdjacentHTML('beforeend', `<option>${vehicle.name}</option>`); });
$('#menuToggle').addEventListener('click', () => { const open = $('#navLinks').classList.toggle('open'); $('#menuToggle').setAttribute('aria-expanded', open); });
document.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', () => $('#navLinks').classList.remove('open')));
$('#modalClose').addEventListener('click', closeModal); $('#vehicleModal').addEventListener('click', (event) => { if (event.target.id === 'vehicleModal') closeModal(); }); document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
document.querySelectorAll('.calc-tab').forEach((tab) => tab.addEventListener('click', () => { document.querySelectorAll('.calc-tab').forEach((item) => item.classList.remove('active')); tab.classList.add('active'); const fuelMode = tab.dataset.calc === 'fuel'; $('#calcLabel').textContent = fuelMode ? '¿Cuánto gastas semanalmente en gasolina?' : '¿Cuántos kilómetros recorres al día?'; $('#calcInput').value = fuelMode ? 450 : 35; $('#calcInput').min = fuelMode ? 50 : 1; $('#calcInput').max = fuelMode ? 2000 : 200; $('#calcRange').min = fuelMode ? 50 : 5; $('#calcRange').max = fuelMode ? 2000 : 200; $('#calcRange').value = $('#calcInput').value; $('#calcUnit').textContent = fuelMode ? 'Bs.' : 'km'; updateSavings(); }));
$('#calcInput').addEventListener('input', () => { $('#calcRange').value = $('#calcInput').value; updateSavings(); }); $('#calcRange').addEventListener('input', () => { $('#calcInput').value = $('#calcRange').value; updateSavings(); });
$('#contactForm').addEventListener('submit', (event) => { event.preventDefault(); $('#formStatus').textContent = '¡Gracias! Un asesor de Huixin Motors te contactará muy pronto.'; event.target.reset(); }); updateSavings();
// Imágenes locales de f-a-huixin.
const localVehicleImages = { ant: 'f-a-huixin/Microauto Rojo en Showroom Moderno.png', 'baby-dragon': 'f-a-huixin/baby dragon.jpeg', cargo: 'f-a-huixin/520.jpeg', family: 'f-a-huixin/WhatsApp Image 2026-12-01 at 2.41.47 PM.jpeg' };
vehicles.forEach((vehicle) => { if (localVehicleImages[vehicle.id]) vehicle.image = localVehicleImages[vehicle.id]; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
vehicles.forEach((vehicle) => { if (vehicle.id === 'ant') vehicle.image = 'f-a-huixin/ant-real.jpeg'; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
// Corrección de catálogo: la unidad roja corresponde al modelo 520, no al Huixin-Ant.
vehicles.splice(0, 1, {id:'ant',name:'Huixin-Ant',category:'Urbanos compactos',tag:'Disponible',image:'f-a-huixin/hero-huixin.png',range:301,speed:100,charge:3,price:'Consultar precio',motor:'30 kW electrico',battery:'31.8 kWh Li-ion',dimensions:'3.35 x 1.50 x 1.61 m',passengers:'4 pasajeros',brakes:'Disco delantero / tambor trasero',description:'El Huixin-Ant es un compacto urbano pensado para moverte con agilidad, eficiencia y estilo.'});
vehicles.push({id:'520',name:'Huixin 520',category:'Urbanos compactos',tag:'Disponible',image:'f-a-huixin/520.jpeg',range:301,speed:100,charge:3,price:'Desde $ 12.990',motor:'30 kW electrico',battery:'31.8 kWh Li-ion',dimensions:'3.35 x 1.50 x 1.61 m',passengers:'4 pasajeros',brakes:'Disco delantero / tambor trasero',description:'El Huixin 520, en su version roja, combina diseno urbano, tamano compacto y movilidad electrica eficiente.'});
$('#modelSelect').insertAdjacentHTML('beforeend', '<option>Huixin 520</option>');
vehicles.forEach((vehicle) => { if (vehicle.id === 'ant') vehicle.image = 'f-a-huixin/hero-huixin.png'; if (vehicle.id === '520') vehicle.image = 'f-a-huixin/520.jpeg'; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
vehicles.forEach((vehicle) => { if (vehicle.id === 'ant') vehicle.image = 'f-a-huixin/ant-real.jpeg'; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
const safeLocalVehicleImages = { ant: 'f-a-huixin/ant-huixin.png', 'baby-dragon': 'f-a-huixin/baby-dragon.jpeg', cargo: 'f-a-huixin/cargo-huixin.jpeg', family: 'f-a-huixin/family-huixin.jpeg' };
vehicles.forEach((vehicle) => { if (safeLocalVehicleImages[vehicle.id]) vehicle.image = safeLocalVehicleImages[vehicle.id]; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
vehicles.forEach((vehicle) => { if (vehicle.id === 'ant') vehicle.image = 'f-a-huixin/hero-huixin.png'; if (vehicle.id === '520') vehicle.image = 'f-a-huixin/520.jpeg'; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
vehicles.forEach((vehicle) => { if (vehicle.id === 'ant') vehicle.image = 'f-a-huixin/ant-real.jpeg'; });
renderVehicles(document.querySelector('.filter-btn.active')?.dataset.category || 'Todos');
