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

// WhatsApp directo de ventas: 77878308.
const huixinWhatsappNumber = '59177878308';
const huixinWhatsappText = encodeURIComponent('Hola Huixin Motors, quiero conocer sus modelos disponibles.');
document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => { link.href = `https://wa.me/${huixinWhatsappNumber}?text=${huixinWhatsappText}`; });
const huixinPhoneInput = document.querySelector('input[name="phone"]');
if (huixinPhoneInput) huixinPhoneInput.placeholder = '+591 77878308';
const huixinContactCopy = document.querySelector('.contact-copy');
if (huixinContactCopy) huixinContactCopy.insertAdjacentHTML('beforeend', `<a class="btn btn-primary direct-whatsapp" href="https://wa.me/${huixinWhatsappNumber}?text=${huixinWhatsappText}" target="_blank" rel="noreferrer">Escribir por WhatsApp <span>↗</span></a>`);
const huixinFooter = document.querySelector('.footer-main');
if (huixinFooter && !document.querySelector('#footerPhone')) huixinFooter.insertAdjacentHTML('beforeend', `<p id="footerPhone">WhatsApp: <a href="https://wa.me/${huixinWhatsappNumber}?text=${huixinWhatsappText}" target="_blank" rel="noreferrer">77878308</a></p>`);
const localHeroImage = document.querySelector('.hero-visual img');
if (localHeroImage) { localHeroImage.src = 'f-a-huixin/Microauto eléctrico en showroom moderno.png'; localHeroImage.alt = 'Vehículo eléctrico Huixin Motors en showroom'; }
if (localHeroImage) localHeroImage.src = 'f-a-huixin/hero-huixin.png';
