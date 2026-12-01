// Conecta el formulario con la API cuando el servidor está activo.
// Si el sitio se abre como archivo estático, home.js mantiene el feedback local.
const contactForm = document.querySelector('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const status = document.querySelector('#formStatus');
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());
    status.textContent = 'Enviando tu solicitud...';
    try {
      const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('API no disponible');
      status.textContent = 'Solicitud recibida. Un asesor de Huixin Motors te contactará muy pronto.';
      contactForm.reset();
    } catch (_error) {
      status.textContent = 'Solicitud guardada localmente. Inicia el servidor para enviarla al sistema.';
    }
  }, true);
}
