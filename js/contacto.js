// Validación de contacto
(function () {
  'use strict';

  function initContactoForm() {
    // Formulario de la landing
    const formulario = document.getElementById('form-contacto');
    if (formulario && formulario.dataset.initialized !== 'true') {
      formulario.dataset.initialized = 'true';

      const inputName = document.getElementById('contact-name');
      const inputEmail = document.getElementById('contact-email');
      const inputPhone = document.getElementById('contact-phone');
      const inputBusiness = document.getElementById('contact-business');
      const inputMessage = document.getElementById('contact-message');

      const errName = document.getElementById('err-contact-name');
      const errEmail = document.getElementById('err-contact-email');
      const errPhone = document.getElementById('err-contact-phone');
      const errBusiness = document.getElementById('err-contact-business');
      const errMessage = document.getElementById('err-contact-message');
      const successMsg = document.getElementById('contact-success-msg');

      function marcarCampo(input, errorEl, isValid) {
        if (!input) return;
        input.setAttribute('aria-invalid', String(!isValid));
        if (errorEl) {
          input.setAttribute('aria-describedby', errorEl.id);
          if (isValid) {
            input.classList.remove('input-invalid');
            errorEl.classList.add('hidden');
          } else {
            input.classList.add('input-invalid');
            errorEl.classList.remove('hidden');
          }
        }
      }

      formulario.addEventListener('input', () => {
        if (successMsg) successMsg.classList.add('hidden');
      });

      formulario.addEventListener('submit', (e) => {
        e.preventDefault();
        if (successMsg) successMsg.classList.add('hidden');

        const nombre = inputName ? inputName.value.trim() : '';
        const correo = inputEmail ? inputEmail.value.trim() : '';
        const celular = inputPhone ? inputPhone.value.trim() : '';
        const negocio = inputBusiness ? inputBusiness.value.trim() : '';

        const nombreValido = nombre.length >= 2;
        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const correoValido = formatoCorreo.test(correo);
        const formatoCelular = /^[0-9]{9}$/;
        const celularValido = !celular || formatoCelular.test(celular);
        const negocioValido = negocio.length >= 2;
        const messageValid = true; // Consulta opcional sin restricción de tamaño

        marcarCampo(inputName, errName, nombreValido);
        marcarCampo(inputEmail, errEmail, correoValido);
        marcarCampo(inputPhone, errPhone, celularValido);
        marcarCampo(inputBusiness, errBusiness, negocioValido);
        marcarCampo(inputMessage, errMessage, messageValid);

        if (nombreValido && correoValido && celularValido && negocioValido && messageValid) {
          if (successMsg) {
            successMsg.classList.remove('hidden');
            successMsg.focus?.();
          }
        } else {
          const primerError = formulario.querySelector('[aria-invalid="true"]');
          if (primerError) {
            primerError.focus();
          }
        }
      });
    }

    // Página de contacto
    const formularioPagina = document.getElementById('contact-form');
    if (formularioPagina && formularioPagina.dataset.initialized !== 'true') {
      formularioPagina.dataset.initialized = 'true';

      const inputNombre = document.getElementById('nombre');
      const inputEmail = document.getElementById('email');
      const inputTelefono = document.getElementById('telefono');
      const mensajeEstado = document.getElementById('form-status');

      formularioPagina.addEventListener('submit', (e) => {
        e.preventDefault();
        if (mensajeEstado) {
          mensajeEstado.innerHTML = '';
          mensajeEstado.className = 'form-feedback';
        }

        const nombreVal = inputNombre ? inputNombre.value.trim() : '';
        const correo = inputEmail ? inputEmail.value.trim() : '';
        const telefonoVal = inputTelefono ? inputTelefono.value.trim() : '';

        const errors = [];
        if (nombreVal.length < 2) {
          errors.push('Por favor, ingresa tu nombre completo (mínimo 2 letras).');
          if (inputNombre) inputNombre.classList.add('input-invalid');
        } else if (inputNombre) {
          inputNombre.classList.remove('input-invalid');
        }

        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formatoCorreo.test(correo)) {
          errors.push('Ingresa un correo electrónico con formato válido.');
          if (inputEmail) inputEmail.classList.add('input-invalid');
        } else if (inputEmail) {
          inputEmail.classList.remove('input-invalid');
        }

        const formatoCelular = /^[0-9]{9}$/;
        if (telefonoVal && !formatoCelular.test(telefonoVal.replace(/\s+/g, '').replace(/^\+51/, ''))) {
          errors.push('El número de celular debe contener 9 dígitos.');
          if (inputTelefono) inputTelefono.classList.add('input-invalid');
        } else if (inputTelefono) {
          inputTelefono.classList.remove('input-invalid');
        }

        if (errors.length > 0) {
          if (mensajeEstado) {
            mensajeEstado.className = 'alert-box error mt-16';
            mensajeEstado.innerHTML = `<ul style="margin: 0; padding-left: 1.25rem;">${errors.map((err) => `<li>${err}</li>`).join('')}</ul>`;
          }
          formularioPagina.querySelector('.input-invalid')?.focus();
        } else {
          if (mensajeEstado) {
            mensajeEstado.className = 'alert-box success mt-16';
            mensajeEstado.innerHTML = `<strong>¡Solicitud validada localmente!</strong><p>Gracias por tu interés en TarkiPay. Nos pondremos en contacto contigo a la brevedad.</p>`;
          }
        }
      });
    }
  }

  window.initContactoForm = initContactoForm;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactoForm);
  } else {
    initContactoForm();
  }
})();
