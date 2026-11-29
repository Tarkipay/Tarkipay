// Importes en soles
(function () {
  'use strict';

  const errorMonto = 'Ingresa un monto mayor a cero. Usa hasta dos decimales, por ejemplo 20,50.';

  function leerMonto(valor) {
    const texto = valor.trim().replace(/^s\/\s*/i, '');
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(texto)) return NaN;
    return Number(texto.replace(',', '.'));
  }

  function validarMonto(campo, opcional = false) {
    const monto = opcional && !campo.value.trim() ? null : leerMonto(campo.value);
    const valido = monto === null || (monto > 0 && monto <= 100000000);
    campo.setCustomValidity(valido ? '' : errorMonto);
    if (!valido) {
      campo.reportValidity();
      throw new Error(errorMonto);
    }
    return monto;
  }

  document.addEventListener('input', ({ target }) => {
    if (target.matches('input[inputmode="decimal"]')) target.setCustomValidity('');
  });

  window.TarkiPayEntradas = { validarMonto };
})();
