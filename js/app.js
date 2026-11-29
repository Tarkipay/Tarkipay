// Menú, pie de página y enlaces
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    cargarComponente('navbar-container', 'components/compartidos/navbar.html', (container, isInPagesDir) => {
      ajustarRutas(container, isInPagesDir);
      prepararMenuMovil(container);
      document.dispatchEvent(
        new CustomEvent('tarkipay:navbar-loaded', { detail: { container, isInPagesDir } })
      );
    });

    cargarComponente('footer-container', 'components/compartidos/footer.html', (container, isInPagesDir) => {
      ajustarRutas(container, isInPagesDir);
      document.dispatchEvent(
        new CustomEvent('tarkipay:footer-loaded', { detail: { container, isInPagesDir } })
      );
    });
  });

  async function cargarComponente(containerId, url, callback) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const isInPagesDir = window.location.pathname.includes('/pages/');
    const ruta = isInPagesDir ? `../${url}` : url;

    try {
      const respuesta = await fetch(ruta);
      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al cargar ${ruta}`);
      }
      const html = await respuesta.text();
      container.innerHTML = html;

      if (typeof callback === 'function') {
        callback(container, isInPagesDir);
      }
    } catch (error) {
      console.error(`[TarkiPay App] Error cargando componente (${url}):`, error);
    }
  }

  function ajustarRutas(container, isInPagesDir) {
    if (!isInPagesDir || !container) return;

    container.querySelectorAll('a').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (href && !href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        if (href.startsWith('#')) {
          anchor.setAttribute('href', `../index.html${href}`);
        } else if (href.startsWith('pages/')) {
          anchor.setAttribute('href', href.replace('pages/', ''));
        } else if (href === '/' || href === 'index.html') {
          anchor.setAttribute('href', '../index.html');
        } else if (!href.startsWith('../')) {
          anchor.setAttribute('href', `../${href}`);
        }
      }
    });

    container.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src');
      if (src && !src.startsWith('http') && !src.startsWith('data:') && !src.startsWith('../')) {
        img.setAttribute('src', `../${src}`);
      }
    });
  }

  function prepararMenuMovil(context) {
    const root = context || document;
    const botonMenu =
      root.getElementById?.('mobile-menu-btn') ||
      document.getElementById('mobile-menu-btn') ||
      root.querySelector?.('.mobile-menu-btn');
    const navegacion =
      root.getElementById?.('main-nav') ||
      document.getElementById('main-nav') ||
      root.querySelector?.('.main-nav');

    if (!botonMenu || !navegacion) return;

    window.matchMedia('(max-width: 1080px)').addEventListener('change', cerrarMenu);

    // Menú móvil
    function abrirMenu() {
      navegacion.classList.add('is-open');
      botonMenu.setAttribute('aria-expanded', 'true');
      botonMenu.setAttribute('aria-label', 'Cerrar menú de navegación');
    }

    function cerrarMenu() {
      navegacion.classList.remove('is-open');
      botonMenu.setAttribute('aria-expanded', 'false');
      botonMenu.setAttribute('aria-label', 'Abrir menú de navegación');
    }

    function alternarMenu() {
      const abierto = navegacion.classList.contains('is-open');
      if (abierto) {
        cerrarMenu();
      } else {
        abrirMenu();
      }
    }

    botonMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      alternarMenu();
    });

    navegacion.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        cerrarMenu();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navegacion.classList.contains('is-open')) {
        cerrarMenu();
        botonMenu.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (navegacion.classList.contains('is-open')) {
        if (!navegacion.contains(e.target) && !botonMenu.contains(e.target)) {
          cerrarMenu();
        }
      }
    });
  }

  window.TarkiPayApp = {
    loadComponent: cargarComponente,
    adjustNavPaths: ajustarRutas,
    initAccessibleMobileMenu: prepararMenuMovil
  };
})();
