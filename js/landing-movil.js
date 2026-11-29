// Secciones y enlaces para pantallas compactas
(function () {
  'use strict';

  const pantallaCompacta = matchMedia('(max-width: 680px), (max-width: 940px) and (pointer: coarse)');
  const secciones = [
    ['inicio', 'Inicio'],
    ['problema', 'El problema'],
    ['solucion', 'Solución'],
    ['beneficios', 'Beneficios'],
    ['onboarding', 'Puesta en marcha'],
    ['como-funciona', 'Cómo funciona'],
    ['nosotros', 'Nosotros'],
    ['contacto', 'Contacto']
  ];
  const rutasDemo = { 'tab-equipo': 'equipo', 'tab-cierre': 'historial' };

  function actualizarEnlaces() {
    const movil = pantallaCompacta.matches;
    document.querySelectorAll('a[href="#demo"], a[data-demo-movil]').forEach((enlace) => {
      const vista = rutasDemo[enlace.dataset.demoTarget] || 'hoy';
      enlace.dataset.demoMovil = '';
      enlace.href = movil ? `pages/demo-movil.html#${vista}` : '#demo';
    });

    const menu = document.getElementById('main-nav');
    const acciones = menu?.querySelector('.nav-actions');
    if (!acciones) return;
    if (movil && menu.firstElementChild !== acciones) menu.prepend(acciones);
    if (!movil && menu.lastElementChild !== acciones) menu.append(acciones);
  }

  function mostrarVista(enfocar = false) {
    const movil = pantallaCompacta.matches;
    const destino = location.hash.slice(1);
    if (movil && destino === 'demo') {
      location.replace('pages/demo-movil.html#hoy');
      return;
    }

    const indice = Math.max(
      0,
      secciones.findIndex(([id]) => id === destino)
    );
    const [id] = secciones[indice];
    const main = document.getElementById('landing-content');
    const pagina = document.getElementById(id);
    document.body.classList.toggle('landing-por-secciones', movil);
    document.body.classList.toggle('landing-seccion-interior', movil && id !== 'inicio');

    for (const bloque of main.querySelectorAll(':scope > div')) {
      bloque.toggleAttribute('data-vista-oculta', movil && bloque !== pagina?.parentElement);
    }

    for (const enlace of document.querySelectorAll('#main-nav a[href^="#"]')) {
      if (movil && enlace.hash === `#${id}`) enlace.setAttribute('aria-current', 'location');
      else enlace.removeAttribute('aria-current');
    }

    const nav = main.querySelector('.navegacion-secciones');
    nav.hidden = !movil;
    nav.replaceChildren();
    if (movil) {
      for (const [posicion, flecha] of [
        [indice - 1, '←'],
        [indice + 1, '→']
      ]) {
        const seccion = secciones[posicion];
        if (!seccion) continue;
        const [hash, titulo] = seccion;
        const enlace = document.createElement('a');
        enlace.href = `#${hash}`;
        enlace.className = posicion < indice ? 'seccion-anterior' : 'seccion-siguiente';
        enlace.textContent = posicion < indice ? `${flecha} ${titulo}` : `${titulo} ${flecha}`;
        enlace.setAttribute('aria-label', `${posicion < indice ? 'Anterior' : 'Siguiente'}: ${titulo}`);
        nav.append(enlace);
      }
      if (enfocar && pagina) {
        const titulo = pagina.querySelector('h1, h2');
        titulo?.setAttribute('tabindex', '-1');
        titulo?.focus({ preventScroll: true });
      }
      if (enfocar || destino) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function iniciar() {
    actualizarEnlaces();
    mostrarVista();
    window.addEventListener('hashchange', () => mostrarVista(true));
    pantallaCompacta.addEventListener('change', () => {
      actualizarEnlaces();
      mostrarVista();
    });
    document.addEventListener('tarkipay:navbar-loaded', () => {
      actualizarEnlaces();
      if (pantallaCompacta.matches) {
        const id = secciones.find(([seccion]) => `#${seccion}` === location.hash)?.[0] || 'inicio';
        document.querySelector(`#main-nav a[href="#${id}"]`)?.setAttribute('aria-current', 'location');
      }
    });
    document.addEventListener('tarkipay:footer-loaded', actualizarEnlaces);

    // Volver al inicio de la sección si se pulsa el enlace activo.
    document.addEventListener('click', (evento) => {
      if (
        !pantallaCompacta.matches ||
        evento.defaultPrevented ||
        evento.button !== 0 ||
        evento.metaKey ||
        evento.ctrlKey ||
        evento.shiftKey ||
        evento.altKey
      )
        return;
      const enlace = evento.target.closest('a[href^="#"]');
      if (enlace?.hash === location.hash && secciones.some(([id]) => enlace.hash === `#${id}`)) {
        evento.preventDefault();
        mostrarVista(true);
      }
    });
  }

  window.TarkiPayMovil = { iniciar, pantallaCompacta };
})();
