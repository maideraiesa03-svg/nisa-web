const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.querySelector('.sr-only').textContent = expanded ? 'Abrir menú' : 'Cerrar menú';
    mainNav.classList.toggle('is-open', !expanded);
  });

  mainNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.querySelector('.sr-only').textContent = 'Abrir menú';
      mainNav.classList.remove('is-open');
    }
  });
}

const mapButton = document.querySelector('#load-map');
const mapFrame = document.querySelector('#map-frame');

if (mapButton && mapFrame) {
  mapButton.addEventListener('click', () => {
    if (mapFrame.querySelector('iframe')) return;

    const iframe = document.createElement('iframe');
    iframe.title = 'Mapa de Google de NAVARRA DE INSTALADORES, S.L. en Villava';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = 'https://maps.google.com/maps?q=R9MQ%2BG7%20Villava%2C%20Navarra&t=&z=15&ie=UTF8&iwloc=&output=embed';
    mapFrame.append(iframe);
    mapButton.textContent = 'Mapa cargado';
    mapButton.disabled = true;
  });
}

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const serviceOptions = contactForm ? [...contactForm.querySelectorAll('input[name="service"]')] : [];

const updateServiceValidity = () => {
  if (!serviceOptions.length) return;
  const hasSelection = serviceOptions.some((option) => option.checked);
  serviceOptions[0].setCustomValidity(hasSelection ? '' : 'Selecciona al menos un tipo de servicio.');
};

serviceOptions.forEach((option) => option.addEventListener('change', updateServiceValidity));
updateServiceValidity();

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    updateServiceValidity();

    if (!contactForm.reportValidity()) return;

    formStatus.textContent = 'El formulario todavía no está conectado y no se ha enviado ningún dato. Para contactar, llama al 948 33 33 18.';
    formStatus.classList.add('form-status-warning');
  });
}

const year = document.querySelector('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

const openingLayout = document.querySelector('.opening-layout');
const pipeLayouts = [...document.querySelectorAll('.pipe-layout')].map((layout) => ({
  layout,
  paths: [...layout.querySelectorAll('.pipe-route-draw')],
  hardware: [...layout.querySelectorAll('.pipe-hardware')],
})).filter(({ paths }) => paths.length > 0);

if (pipeLayouts.length) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = null;

  const drawPipe = () => {
    frameId = null;
    const viewportHeight = window.innerHeight;
    const mobile = window.matchMedia('(max-width: 700px)').matches;

    pipeLayouts.forEach(({ layout, paths, hardware }) => {
      if (reducedMotion.matches) {
        paths.forEach((path) => { path.style.strokeDashoffset = '0'; });
        hardware.forEach((part) => { part.style.opacity = '1'; });
        return;
      }

      const bounds = layout.getBoundingClientRect();
      const start = viewportHeight * (mobile ? 0.72 : 0.62);
      const distance = Math.max(bounds.height - viewportHeight * 0.1, 1);
      const progress = Math.max(0, Math.min(1, (start - bounds.top) / distance));
      paths.forEach((path) => { path.style.strokeDashoffset = String(1 - progress); });
      hardware.forEach((part) => {
        const threshold = Number(part.dataset.pipeProgress) || (part.classList.contains('pipe-hardware-mobile') ? 0.58 : 0.34);
        part.style.opacity = progress >= threshold ? '1' : '0';
      });
    });
  };

  const schedulePipeDraw = () => {
    if (frameId === null) frameId = window.requestAnimationFrame(drawPipe);
  };

  window.addEventListener('scroll', schedulePipeDraw, { passive: true });
  window.addEventListener('resize', schedulePipeDraw);
  reducedMotion.addEventListener('change', schedulePipeDraw);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedulePipeDraw);
    pipeLayouts.forEach(({ layout }) => observer.observe(layout));
  }
  schedulePipeDraw();
}

const floatingCall = document.querySelector('.floating-call');
if (openingLayout && floatingCall && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    floatingCall.classList.toggle('is-hidden-over-opening', entry.isIntersecting);
  }).observe(openingLayout);
}
