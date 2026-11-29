// Landing
(function () {
  'use strict';

  if (window.__tarkipayLandingLoaded) return;
  window.__tarkipayLandingLoaded = true;

  // Secciones de la landing

  const secciones = {
    'hero-container': '01_hero.html',
    'problema-container': '02_problema.html',
    'solucion-container': '03_solucion.html',
    'beneficios-container': '04_beneficios.html',
    'onboarding-container': '04b_onboarding.html',
    'como-funciona-container': '05_como_funciona.html',
    'demo-container': '06_demo.html',
    'nosotros-container': '07_nosotros.html',
    'contacto-container': '08_contacto.html'
  };

  async function cargarFragmento(id, ruta) {
    const contenedor = document.getElementById(id);
    if (!contenedor || contenedor.firstElementChild) return;

    try {
      const respuesta = await fetch(ruta, { cache: 'no-store' });
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      const html = await respuesta.text();
      contenedor.innerHTML = html.replace(/<!-- Code injected by live-server -->[\s\S]*?<\/script>/gi, '');
    } catch (error) {
      console.error('No se pudo cargar ' + ruta + ': ' + error.message);
    }
  }

  async function cargarSecciones() {
    for (const [id, archivo] of Object.entries(secciones)) {
      await cargarFragmento(id, 'components/secciones/' + archivo);
    }
    await cargarFragmento('modals-container', 'components/compartidos/modals.html');
  }

  // Inicio de la demo

  let demoIniciada = false;

  function iniciarDemoEscritorio() {
    if (demoIniciada || window.TarkiPayMovil.pantallaCompacta.matches) return;
    demoIniciada = true;

    window.initTarkiPayDemo(window.TarkiPayEjemplos).catch((error) => {
      const feedback = document.querySelector('#demo .demo-intro p');
      if (feedback) {
        feedback.textContent = error.message;
        feedback.setAttribute('role', 'alert');
      }
    });
  }

  // Modales y vistas

  function prepararInteracciones() {
    const modalPermisos = document.getElementById('modal-permisos');
    const openPermisosModal = () => {
      if (modalPermisos) modalPermisos.classList.remove('hidden');
    };

    const btnOpenPermisosInfo = document.getElementById('btn-open-permisos-info');
    if (btnOpenPermisosInfo && btnOpenPermisosInfo.dataset.bound !== 'true') {
      btnOpenPermisosInfo.dataset.bound = 'true';
      btnOpenPermisosInfo.addEventListener('click', openPermisosModal);
    }

    const bindFooterPermisos = () => {
      const btnFooterPermisos = document.getElementById('btn-footer-permisos');
      if (btnFooterPermisos && btnFooterPermisos.dataset.bound !== 'true') {
        btnFooterPermisos.dataset.bound = 'true';
        btnFooterPermisos.addEventListener('click', openPermisosModal);
      }
    };
    bindFooterPermisos();

    const btnCloseModalPermisos = document.getElementById('btn-close-modal-permisos');
    if (btnCloseModalPermisos && btnCloseModalPermisos.dataset.bound !== 'true') {
      btnCloseModalPermisos.dataset.bound = 'true';
      btnCloseModalPermisos.addEventListener('click', () => {
        if (modalPermisos) modalPermisos.classList.add('hidden');
      });
    }

    const btnAcceptPermisos = document.getElementById('btn-accept-permisos');
    if (btnAcceptPermisos && btnAcceptPermisos.dataset.bound !== 'true') {
      btnAcceptPermisos.dataset.bound = 'true';
      btnAcceptPermisos.addEventListener('click', () => {
        if (modalPermisos) modalPermisos.classList.add('hidden');
      });
    }

    const btnRejectPermisos = document.getElementById('btn-reject-permisos');
    if (btnRejectPermisos && btnRejectPermisos.dataset.bound !== 'true') {
      btnRejectPermisos.dataset.bound = 'true';
      btnRejectPermisos.addEventListener('click', () => {
        if (modalPermisos) modalPermisos.classList.add('hidden');
      });
    }

    const modalLegal = document.getElementById('modal-legal');
    const modalLegalTitle = document.getElementById('modal-legal-title');
    const modalLegalBody = document.getElementById('modal-legal-body');

    const bindLegalButtons = () => {
      document.querySelectorAll('.footer-link-btn[data-legal]').forEach((btn) => {
        if (btn.dataset.bound !== 'true') {
          btn.dataset.bound = 'true';
          btn.addEventListener('click', () => {
            const type = btn.dataset.legal;
            if (modalLegalTitle && modalLegalBody) {
              if (type === 'privacidad') {
                modalLegalTitle.textContent = 'Política de Privacidad de TarkiPay';
                modalLegalBody.innerHTML = `
                  <p class="mb-12"><strong>1. Alcance de los datos:</strong> TarkiPay procesa únicamente los campos visibles en notificaciones compatibles de pago (monto, hora, nombre del emisor y billetera de origen) con el fin de mostrárselos al equipo autorizado del comercio.</p>
                  <p class="mb-12"><strong>2. Exclusión de datos bancarios sensibles:</strong> KAYRAQ nunca solicita ni almacena contraseñas bancarias, claves de billeteras digitales ni saldos totales de cuenta.</p>
                  <p><strong>3. Control del titular:</strong> El propietario del negocio puede revocar el acceso de cualquier colaborador o desconectar una fuente de notificaciones en cualquier momento.</p>
                `;
              } else {
                modalLegalTitle.textContent = 'Términos y Condiciones de Uso';
                modalLegalBody.innerHTML = `
                  <p class="mb-12"><strong>1. Naturaleza informativa del servicio:</strong> TarkiPay es una herramienta de apoyo operativo que replica avisos de notificaciones. Un aviso detectado no constituye un estado de cuenta ni reemplaza la comprobación en la billetera receptora.</p>
                  <p><strong>2. Uso en el comercio:</strong> El administrador del negocio es responsable de definir los permisos y horarios de los colaboradores invitados mediante códigos de acceso.</p>
                `;
              }
            }
            if (modalLegal) modalLegal.classList.remove('hidden');
          });
        }
      });
    };
    bindLegalButtons();

    const btnCloseModalLegal = document.getElementById('btn-close-modal-legal');
    if (btnCloseModalLegal && btnCloseModalLegal.dataset.bound !== 'true') {
      btnCloseModalLegal.dataset.bound = 'true';
      btnCloseModalLegal.addEventListener('click', () => {
        if (modalLegal) modalLegal.classList.add('hidden');
      });
    }

    const btnOkModalLegal = document.getElementById('btn-ok-modal-legal');
    if (btnOkModalLegal && btnOkModalLegal.dataset.bound !== 'true') {
      btnOkModalLegal.dataset.bound = 'true';
      btnOkModalLegal.addEventListener('click', () => {
        if (modalLegal) modalLegal.classList.add('hidden');
      });
    }

    document.addEventListener('tarkipay:footer-loaded', () => {
      bindFooterPermisos();
      bindLegalButtons();
    });

    document.querySelectorAll('.modal-backdrop').forEach((modal) => {
      if (modal.dataset.accessibleBound === 'true') return;
      modal.dataset.accessibleBound = 'true';

      let triggerElement;
      const getFocusable = () =>
        [...modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter(
          (el) => !el.disabled && el.getClientRects().length
        );

      new MutationObserver(() => {
        if (!modal.classList.contains('hidden')) {
          triggerElement = document.activeElement;
          const focusables = getFocusable();
          if (focusables.length) focusables[0].focus();
        } else if (triggerElement && typeof triggerElement.focus === 'function') {
          triggerElement.focus();
        }
        document.body.style.overflow = document.querySelector('.modal-backdrop:not(.hidden)') ? 'hidden' : '';
      }).observe(modal, { attributes: true, attributeFilter: ['class'] });

      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });

      modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.classList.add('hidden');
        if (e.key !== 'Tab') return;

        const items = getFocusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    });

    const btnOnbPermisos = document.getElementById('btn-trigger-permisos-from-onb');
    if (btnOnbPermisos && btnOnbPermisos.dataset.bound !== 'true') {
      btnOnbPermisos.dataset.bound = 'true';
      btnOnbPermisos.addEventListener('click', openPermisosModal);
    }

    // Carrusel de escenarios
    const carrusel = document.querySelector('[data-problem-carousel]');
    if (carrusel && carrusel.dataset.bound !== 'true') {
      carrusel.dataset.bound = 'true';
      const track = carrusel.querySelector('[data-track]');
      const slides = Array.from(carrusel.querySelectorAll('.tp-problem-slide'));
      const tabs = Array.from(carrusel.querySelectorAll('.tp-carousel-tab'));
      const dots = Array.from(carrusel.querySelectorAll('.tp-dot'));
      const prevBtn = carrusel.querySelector('[data-prev]');
      const nextBtn = carrusel.querySelector('[data-next]');
      let indice = 0;
      let temporizador = null;

      const mostrarEscena = (index) => {
        indice = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${indice * 100}%)`;

        slides.forEach((slide, i) => slide.classList.toggle('active', i === indice));
        tabs.forEach((tab, i) => {
          const isActive = i === indice;
          tab.classList.toggle('active', isActive);
          tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        dots.forEach((dot, i) => dot.classList.toggle('active', i === indice));
      };

      const iniciarCarrusel = () => {
        pausarCarrusel();
        temporizador = setInterval(() => mostrarEscena(indice + 1), 5500);
      };

      const pausarCarrusel = () => {
        if (temporizador) clearInterval(temporizador);
      };

      tabs.forEach((tab, i) =>
        tab.addEventListener('click', () => {
          mostrarEscena(i);
          iniciarCarrusel();
        })
      );
      dots.forEach((dot, i) =>
        dot.addEventListener('click', () => {
          mostrarEscena(i);
          iniciarCarrusel();
        })
      );
      prevBtn?.addEventListener('click', () => {
        mostrarEscena(indice - 1);
        iniciarCarrusel();
      });
      nextBtn?.addEventListener('click', () => {
        mostrarEscena(indice + 1);
        iniciarCarrusel();
      });

      let inicioToque = 0;
      track.addEventListener(
        'touchstart',
        (e) => {
          inicioToque = e.touches[0].clientX;
        },
        { passive: true }
      );
      track.addEventListener('touchend', (e) => {
        const diff = inicioToque - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 45) {
          mostrarEscena(diff > 0 ? indice + 1 : indice - 1);
          iniciarCarrusel();
        }
      });

      carrusel.addEventListener('mouseenter', pausarCarrusel);
      carrusel.addEventListener('mouseleave', iniciarCarrusel);
      iniciarCarrusel();
    }

    if (typeof window.initProductShowcase === 'function') {
      window.initProductShowcase();
    }
    if (typeof window.initContactoForm === 'function') {
      window.initContactoForm();
    }
  }

  // Animaciones al desplazarse

  function prepararAnimaciones() {
    const sections = document.querySelectorAll('main > div > section, main > section');
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    sections.forEach((sec) => {
      if (sec.id === 'inicio') return; // El Hero usa su propia animación repetible
      sec.classList.add('fade-in-section');
      observer.observe(sec);
    });

    const heroSection = document.getElementById('inicio');
    if (heroSection) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              heroSection.classList.add('hero-animate');
            } else {
              heroSection.classList.remove('hero-animate');
            }
          });
        },
        {
          threshold: 0.2
        }
      );
      heroObserver.observe(heroSection);
    }
  }

  // Inicio de la página

  async function iniciarLanding() {
    await cargarSecciones();
    window.TarkiPayMovil.iniciar();
    prepararInteracciones();
    iniciarDemoEscritorio();
    window.TarkiPayMovil.pantallaCompacta.addEventListener('change', iniciarDemoEscritorio);
    prepararAnimaciones();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarLanding);
  } else {
    iniciarLanding();
  }
})();
