// Demo móvil
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const { day, time, create } = window.TarkiPayCore;
  const { validarMonto } = window.TarkiPayEntradas;
  const arranque = Date.now();
  const inicio = Date.parse(day(arranque) + 'T14:33:00-05:00');
  const api = create(window.TarkiPayEjemplos, {
    enMemoria: true,
    now: () => inicio + Date.now() - arranque
  });
  const soles = (valor) => (valor === null ? 'Sin monto' : 'S/ ' + valor.toFixed(2));
  const fecha = new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
  const diaCorto = (iso) => fecha.format(new Date(iso + 'T12:00:00Z'));
  const alcances = { all: 'Todos los períodos', today: 'Solo hoy', week: 'Esta semana', month: 'Este mes' };
  const turnoInicial = { days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '18:00' };
  const sinFiltros = () => ({ amount: null, sender: '', channel: 'all', start: '', end: '' });
  let filtros = sinFiltros();
  let periodo = { type: 'day', date: api.today() };
  let integrante;
  let boxId;
  let accionConfirmada;

  function mostrarMensaje(id, mensaje) {
    $(id).textContent = mensaje;
  }

  function abrir(id) {
    const dialogo = $(id);
    const error = dialogo.querySelector('.app-error');
    const foco = document.activeElement;
    const seccion = foco.closest('.app-vista');
    if (seccion) {
      dialogo.addEventListener(
        'close',
        () => {
          if (!foco.isConnected && !seccion.hidden && !document.querySelector('dialog[open]')) {
            seccion.querySelector('h1').focus({ preventScroll: true });
          }
        },
        { once: true }
      );
    }
    if (error) error.textContent = '';
    dialogo.showModal();
  }

  function confirmar(pregunta, etiqueta, accion, dialogoAnterior) {
    mostrarMensaje('pregunta-confirmacion', pregunta);
    mostrarMensaje('confirmar-accion', etiqueta);
    accionConfirmada = accion;
    const ruta = location.hash;
    if (dialogoAnterior) dialogoAnterior.close();
    abrir('confirmacion');
    if (dialogoAnterior) {
      $('confirmacion').addEventListener(
        'close',
        () => {
          if (accionConfirmada && location.hash === ruta && !document.querySelector('dialog[open]'))
            abrir(dialogoAnterior.id);
        },
        { once: true }
      );
    }
  }

  function al(id, evento, accion, estado = 'estado-avisos') {
    $(id).addEventListener(evento, (e) => {
      if (evento === 'submit') e.preventDefault();
      const error = e.currentTarget.closest('dialog')?.querySelector('.app-error');
      if (error) error.textContent = '';
      try {
        accion(e);
      } catch (fallo) {
        if (error) error.textContent = fallo.message;
        else mostrarMensaje(estado, fallo.message);
      }
    });
  }

  function actualizarPerfil() {
    const negocio = api.context().business;
    mostrarMensaje('saludo', negocio.ownerName.split(/\s+/)[0]);
    document.querySelectorAll('[data-negocio]').forEach((nodo) => {
      nodo.textContent = negocio.name;
    });
  }

  // Avisos y filtros
  function abrirAviso(aviso) {
    api.detail(aviso.id);
    mostrarMensaje('detalle-monto', soles(aviso.amount));
    mostrarMensaje('detalle-nombre', aviso.sender);
    mostrarMensaje(
      'detalle-origen',
      (aviso.channel === 'No disponible' ? 'Origen no identificado' : aviso.channel) +
        ' · ' +
        (aviso.payTime || 'Recibido ' + aviso.receiveTime)
    );
    mostrarMensaje('detalle-codigo', aviso.id);
    abrir('detalle-aviso');
  }

  function mostrarAvisos(id, avisos, vacio, conFecha = false) {
    const lista = $(id);
    lista.replaceChildren();
    if (!avisos.length) {
      const mensaje = document.createElement('li');
      mensaje.className = 'app-tarjeta';
      mensaje.textContent = vacio;
      lista.append(mensaje);
      return;
    }

    for (const aviso of avisos) {
      const fila = $('fila-aviso').content.cloneNode(true);
      const origen = fila.querySelector('.app-origen');
      const identificado = aviso.channel !== 'No disponible';
      origen.textContent = identificado ? aviso.channel[0] : '?';
      origen.dataset.billetera = aviso.channel;
      fila.querySelector('.app-remitente').textContent = aviso.sender;
      fila.querySelector('.app-origen-aviso').textContent = identificado
        ? aviso.channel
        : 'Origen no identificado';
      const estado = fila.querySelector('.app-estado-aviso');
      estado.textContent = aviso.amount === null ? 'Datos por revisar' : 'Aviso detectado';
      estado.classList.toggle('app-incompleto', aviso.amount === null);
      fila.querySelector('.app-monto').textContent = soles(aviso.amount);
      fila.querySelector('.app-hora').textContent =
        (conFecha ? diaCorto(aviso.date) + ' · ' : '') + (aviso.payTime || aviso.receiveTime);
      fila.querySelector('button').addEventListener('click', () => abrirAviso(aviso));
      lista.append(fila);
    }
  }

  function mostrarHoy() {
    const dia = { type: 'day', date: api.today() };
    const total = api.report(dia);
    const filas = api.query(dia, filtros);
    const activos = [
      filtros.amount !== null ? soles(filtros.amount) : '',
      filtros.sender,
      filtros.channel !== 'all' ? filtros.channel : '',
      [filtros.start, filtros.end].filter(Boolean).join('–')
    ].filter(Boolean);

    mostrarMensaje('total-hoy', soles(total.cents / 100));
    mostrarMensaje('cantidad-hoy', total.known + ' con monto');
    mostrarMensaje('avisos-hoy', total.count);
    mostrarMensaje(
      'equipo-hoy',
      api.team().filter((m) => m.role === 'collab' && m.active && m.inShift).length
    );
    mostrarMensaje('ultima-actualizacion', 'Última: ' + time(api.context().business.lastSyncAt));
    $('resumen-filtros').hidden = !activos.length;
    mostrarMensaje('filtros-activos', activos.join(' · '));
    mostrarAvisos(
      'lista-avisos',
      filas,
      activos.length ? 'Sin coincidencias. Prueba otros filtros.' : 'Todavía no hay avisos.'
    );
  }

  function limpiarFiltros() {
    $('busqueda-avisos').reset();
    $('buscar-monto').setCustomValidity('');
    $('busqueda-avisos').querySelector('.app-error').textContent = '';
    filtros = sinFiltros();
    mostrarHoy();
    mostrarMensaje('estado-avisos', 'Filtros borrados.');
  }

  al('busqueda-avisos', 'submit', () => {
    const consulta = {
      amount: validarMonto($('buscar-monto'), true),
      sender: $('buscar-aviso').value.trim(),
      channel: $('filtrar-billetera').value,
      start: $('hora-desde').value,
      end: $('hora-hasta').value
    };
    const filas = api.query({ type: 'day', date: api.today() }, consulta);
    filtros = consulta;
    $('filtros').close();
    mostrarHoy();
    mostrarMensaje(
      'estado-avisos',
      filas.length === 1 ? '1 aviso encontrado.' : filas.length + ' avisos encontrados.'
    );
  });

  al('actualizar-avisos', 'click', () => {
    const resultado = api.sync();
    mostrarHoy();
    mostrarMensaje('estado-avisos', resultado.failed ? resultado.error : 'Lista actualizada.');
  });

  al('simular-aviso', 'click', () => {
    const resultado = api.simulate();
    mostrarHoy();
    mostrarHistorial();
    if (resultado.added && $('sonido').checked) reproducirSonido();
    mostrarMensaje(
      'estado-avisos',
      resultado.added ? 'Se agregó un aviso.' : 'No llegó ningún aviso. Revisa la captura en Dispositivos.'
    );
  });

  function reproducirSonido() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const audio = new Audio();
    const tono = audio.createOscillator();
    const volumen = audio.createGain();
    volumen.gain.value = 0.08;
    tono.connect(volumen).connect(audio.destination);
    tono.start();
    tono.stop(audio.currentTime + 0.15);
    tono.addEventListener('ended', () => audio.close(), { once: true });
  }

  // Historial
  function mostrarHistorial() {
    const resultado = api.report(periodo);
    const [desde, hasta] = api.bounds(periodo);
    mostrarMensaje(
      'fechas-periodo',
      desde === hasta ? diaCorto(desde) : diaCorto(desde) + ' – ' + diaCorto(hasta)
    );
    mostrarMensaje('total-periodo', soles(resultado.cents / 100));
    mostrarMensaje('cantidad-periodo', resultado.count + ' avisos · ' + resultado.known + ' con monto');
    $('desglose').replaceChildren();
    for (const grupo of resultado.groups) {
      const fila = document.createElement('div');
      const nombre = document.createElement('dt');
      const monto = document.createElement('dd');
      nombre.textContent = grupo.channel === 'No disponible' ? 'Origen no identificado' : grupo.channel;
      monto.textContent = soles(grupo.cents / 100) + ' · ' + grupo.count + ' avisos';
      fila.append(nombre, monto);
      $('desglose').append(fila);
    }
    document.querySelectorAll('[data-periodo]').forEach((boton) => {
      boton.setAttribute('aria-pressed', String(boton.dataset.periodo === periodo.type));
    });
    mostrarAvisos('lista-historial', resultado.rows, 'Sin avisos en este período.', true);
  }

  document.querySelectorAll('[data-periodo]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const type = boton.dataset.periodo;
      if (type === 'range') {
        $('mes-inicio').value = periodo.from || api.today().slice(0, 7);
        $('mes-fin').value = periodo.to || api.today().slice(0, 7);
        abrir('rango');
      } else {
        periodo = { type, date: api.today() };
        mostrarHistorial();
      }
    });
  });

  al('form-rango', 'submit', () => {
    const rango = { type: 'range', date: api.today(), from: $('mes-inicio').value, to: $('mes-fin').value };
    api.report(rango);
    periodo = rango;
    $('rango').close();
    mostrarHistorial();
  });

  // Equipo
  function filaEnlace(titulo, subtitulo, iniciales, abrirDetalle) {
    const fila = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'app-fila app-fila-enlace';
    const icono = document.createElement('span');
    icono.className = 'app-origen';
    icono.textContent = iniciales;
    icono.setAttribute('aria-hidden', 'true');
    const texto = document.createElement('span');
    const detalle = document.createElement('small');
    detalle.textContent = subtitulo;
    texto.append(titulo, detalle);
    const flecha = document.createElement('span');
    flecha.textContent = '›';
    flecha.setAttribute('aria-hidden', 'true');
    boton.append(icono, texto, flecha);
    boton.addEventListener('click', abrirDetalle);
    fila.append(boton);
    return fila;
  }

  function mostrarEquipo() {
    const equipo = api.team();
    mostrarMensaje('accesos-equipo', equipo.filter((persona) => persona.active).length);
    $('lista-equipo').replaceChildren();
    for (const persona of equipo) {
      const iniciales = persona.name
        .split(/\s+/)
        .slice(0, 2)
        .map((palabra) => palabra[0])
        .join('');
      const rol = persona.role === 'admin' ? 'Administración' : 'Colaboración';
      const acceso = persona.active ? alcances[persona.scope] : 'Acceso retirado';
      $('lista-equipo').append(
        filaEnlace(persona.name, rol + ' · ' + acceso, iniciales, () => abrirIntegrante(persona))
      );
    }
    $('invitaciones').replaceChildren();
    for (const invitacion of api.invitations().slice(-3).reverse()) {
      const tarjeta = document.createElement('article');
      tarjeta.className = 'app-tarjeta';
      const titulo = document.createElement('h2');
      titulo.textContent = invitacion.name;
      const codigo = document.createElement('p');
      codigo.textContent =
        invitacion.state === 'available'
          ? 'Código ' + invitacion.code + ' · vence a las ' + time(invitacion.expiresAt)
          : 'Código ' + { revoked: 'revocado', used: 'usado', expired: 'vencido' }[invitacion.state];
      tarjeta.append(titulo, codigo);
      $('invitaciones').append(tarjeta);
    }
  }

  function abrirIntegrante(persona) {
    integrante = persona;
    mostrarMensaje('nombre-integrante', persona.name);
    mostrarMensaje('acceso-integrante', persona.active ? alcances[persona.scope] : 'Acceso retirado');
    $('form-integrante').hidden = persona.role !== 'collab' || !persona.active;
    if (persona.schedule) {
      $('alcance-integrante').value = persona.scope;
      $('turno-inicio').value = persona.schedule.start;
      $('turno-fin').value = persona.schedule.end;
    }
    abrir('integrante');
  }

  al('form-invitacion', 'submit', () => {
    api.invite($('nombre-invitado').value, $('alcance-invitacion').value, turnoInicial);
    $('form-invitacion').reset();
    $('invitacion').close();
    mostrarEquipo();
    mostrarMensaje('estado-equipo', 'Código de invitación listo.');
  });

  al('form-integrante', 'submit', () => {
    api.editMember(integrante.id, $('alcance-integrante').value, {
      days: integrante.schedule.days,
      start: $('turno-inicio').value,
      end: $('turno-fin').value
    });
    $('integrante').close();
    mostrarEquipo();
    mostrarHoy();
    mostrarMensaje('estado-equipo', 'Cambios guardados.');
  });

  al('retirar-integrante', 'click', () =>
    confirmar(
      '¿Retirar el acceso a ' + integrante.name + '?',
      'Retirar acceso',
      () => {
        api.revokeMember(integrante.id, true);
        mostrarEquipo();
        mostrarHoy();
        mostrarMensaje('estado-equipo', 'Acceso retirado.');
      },
      $('integrante')
    )
  );

  // Dispositivos
  function mostrarDispositivos() {
    const permiso = api.ecosystem().state.receiverPermission;
    const boxes = api.boxes();
    const principal = boxes[0];
    const conectado = principal?.status === 'Conectado virtual';
    $('estado-box').closest('.app-box').toggleAttribute('data-desconectado', !conectado);
    mostrarMensaje('estado-box', conectado ? 'Conectado' : 'Sin conexión');
    mostrarMensaje(
      'ultima-senal-box',
      principal?.lastSeenAt ? 'Última conexión: ' + time(principal.lastSeenAt) : 'Aún sin comunicación'
    );
    mostrarMensaje('estado-captura', permiso ? 'Captura activa' : 'Captura desactivada');
    $('lista-box').replaceChildren();
    boxes.forEach((box, indice) => {
      const nombre = indice ? 'Box ' + (indice + 1) : 'Box Mostrador';
      $('lista-box').append(
        filaEnlace(nombre, box.sent + ' avisos enviados', 'BX', () => {
          boxId = box.id;
          mostrarMensaje('titulo-detalle-box', nombre);
          mostrarMensaje('respuesta-box', '');
          detalleBox();
          abrir('detalle-box');
        })
      );
    });
  }

  function detalleBox() {
    const box = api.boxes().find((b) => b.id === boxId);
    const conectado = box.status === 'Conectado virtual';
    mostrarMensaje('detalle-estado-box', conectado ? 'Conectado · Box virtual' : 'Sin conexión');
    mostrarMensaje('conectar-box', conectado ? 'Simular desconexión' : 'Simular conexión');
    return conectado;
  }

  al(
    'probar-box',
    'click',
    () => {
      mostrarMensaje(
        'respuesta-box',
        detalleBox()
          ? 'El Box virtual respondió.'
          : 'El Box está desconectado. Simula la conexión para volver a probar.'
      );
    },
    'respuesta-box'
  );

  al(
    'conectar-box',
    'click',
    () => {
      api.boxCommunication(boxId, !detalleBox());
      detalleBox();
      mostrarDispositivos();
      mostrarMensaje('respuesta-box', 'Estado actualizado.');
    },
    'respuesta-box'
  );

  al(
    'crear-codigo-box',
    'click',
    () => {
      const codigo = api.newBoxCode();
      mostrarMensaje('codigo-box-ejemplo', 'Código: ' + codigo.code);
      $('codigo-box').focus();
    },
    'codigo-box-ejemplo'
  );

  al('form-vincular-box', 'submit', () => {
    const codigo = $('codigo-box').value;
    const datos = api.pairBox(codigo, false);
    confirmar(
      '¿Vincular el Box a ' + datos.businessName + '?',
      'Vincular Box',
      () => {
        api.pairBox(codigo, true);
        mostrarDispositivos();
        mostrarMensaje('estado-dispositivos', 'Box vinculado. Ya puedes simular la conexión.');
      },
      $('vincular-box')
    );
  });

  // Ajustes
  al('form-fuentes', 'submit', () => {
    api.configureSimulation({ receiverPermission: $('captura-permiso').checked });
    api.source('Yape', $('captura-yape').checked);
    api.source('Plin', $('captura-plin').checked);
    $('fuentes').close();
    mostrarDispositivos();
    mostrarMensaje('estado-dispositivos', 'Fuentes guardadas.');
    mostrarMensaje('estado-ajustes', 'Fuentes guardadas.');
  });

  al('form-perfil', 'submit', () => {
    api.updateBusiness($('nombre-negocio').value, $('nombre-admin').value);
    $('perfil').close();
    actualizarPerfil();
    mostrarEquipo();
    mostrarMensaje('estado-ajustes', 'Perfil guardado.');
  });

  al('sonido', 'change', () =>
    mostrarMensaje('estado-ajustes', $('sonido').checked ? 'Sonido activado.' : 'Sonido silenciado.')
  );
  al('restablecer', 'click', () =>
    confirmar('¿Restablecer los datos de ejemplo?', 'Restablecer demo', () => location.reload())
  );
  al('form-confirmacion', 'submit', () => {
    accionConfirmada();
    accionConfirmada = null;
    $('confirmacion').close();
  });

  // Navegación y diálogos
  const enlaces = Array.from(document.querySelectorAll('.app-barra a'));
  function mostrarVista(enfocar = false) {
    const activa = enlaces.find((enlace) => enlace.hash === location.hash) || enlaces[0];
    document.querySelector('dialog[open]')?.close();
    for (const enlace of enlaces) {
      const vista = $(enlace.hash.slice(1));
      vista.hidden = enlace !== activa;
      if (enlace === activa) enlace.setAttribute('aria-current', 'page');
      else enlace.removeAttribute('aria-current');
    }
    if (enfocar) document.querySelector(activa.hash + ' h1').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.addEventListener('click', ({ target }) => {
    if (target.closest('[data-limpiar]')) limpiarFiltros();
    const cerrar = target.closest('[data-cerrar]');
    if (cerrar) cerrar.closest('dialog').close();

    const id = target.closest('[data-abrir]')?.dataset.abrir;
    if (!id) return;
    if (id === 'filtros') {
      $('buscar-monto').value = filtros.amount === null ? '' : filtros.amount.toFixed(2).replace('.', ',');
      $('buscar-monto').setCustomValidity('');
      $('buscar-aviso').value = filtros.sender;
      $('filtrar-billetera').value = filtros.channel;
      $('hora-desde').value = filtros.start;
      $('hora-hasta').value = filtros.end;
    }
    if (id === 'fuentes') {
      $('captura-permiso').checked = api.ecosystem().state.receiverPermission;
      const fuentes = api.context().business.sources;
      $('captura-yape').checked = fuentes.Yape.active;
      $('captura-plin').checked = fuentes.Plin.active;
    }
    if (id === 'perfil') {
      const negocio = api.context().business;
      $('nombre-negocio').value = negocio.name;
      $('nombre-admin').value = negocio.ownerName;
    }
    if (id === 'vincular-box') {
      $('codigo-box').value = '';
      mostrarMensaje('codigo-box-ejemplo', '');
    }
    abrir(id);
  });

  document.addEventListener('input', ({ target }) => {
    const error = target.closest('form')?.querySelector('.app-error');
    if (error) error.textContent = '';
  });

  window.addEventListener('hashchange', () => mostrarVista(true));
  document.querySelector('.app-barra').addEventListener('click', (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    const enlace = evento.target.closest('a');
    if (enlace?.hash === location.hash) {
      evento.preventDefault();
      mostrarVista(true);
    }
  });
  const boxInicial = api.newBoxCode();
  api.pairBox(boxInicial.code, true);
  api.boxCommunication(boxInicial.id, true);
  api.sync();
  actualizarPerfil();
  mostrarHoy();
  mostrarHistorial();
  mostrarEquipo();
  mostrarDispositivos();
  mostrarVista();
})();
