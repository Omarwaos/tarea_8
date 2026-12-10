import { apiFetch } from './app.js';

/**
 * Inicializa la vista de Sufragio Electrónico.
 */
export function iniciarSufragio() {
  const contenedor = document.getElementById('contenido-sufragio');

  contenedor.innerHTML = `
    <div class="sufragio-box">
      <div id="feedback-sufragio"></div>

      <label for="input-dni-sufragio"><strong>Ingrese DNI</strong></label>
      <form id="form-buscar-dni" class="sufragio-buscador">
        <input
          type="text"
          id="input-dni-sufragio"
          class="input"
          maxlength="8"
          placeholder="Ej: 77885500"
          autocomplete="off"
          required
        >
        <button type="submit" class="btn">Buscar</button>
      </form>

      <div id="zona-votacion"></div>
    </div>
  `;

  document.getElementById('form-buscar-dni').addEventListener('submit', buscarTrabajadorParaVotar);
  document.getElementById('input-dni-sufragio').focus();
}

/**
 * Consulta GET /api/sufragios/estado/:dni y decide qué mostrar en pantalla.
 */
async function buscarTrabajadorParaVotar(e) {
  e.preventDefault();

  const inputDni = document.getElementById('input-dni-sufragio');
  const zona = document.getElementById('zona-votacion');
  const dni = inputDni.value.trim();

  if (!/^\d{8}$/.test(dni)) {
    mostrarMensajeSufragio('Ingrese un DNI válido de 8 dígitos numéricos.', 'error');
    zona.innerHTML = '';
    return;
  }

  zona.innerHTML = '<p>Verificando datos del trabajador...</p>';
  limpiarMensajeSufragio();

  try {
    const res = await apiFetch(`/api/sufragios/estado/${dni}`);
    renderizarResultadoBusqueda(res);
  } catch (error) {
    zona.innerHTML = '';
    mostrarMensajeSufragio(error.message, 'error');
  }
}

/**
 * Pinta el nombre del trabajador y, debajo de la línea:
 * - Si puede votar: el nombre del comité y los botones de cada candidato.
 * - Si no hay comicios activos o ya votó: el mensaje correspondiente.
 */
function renderizarResultadoBusqueda(res) {
  const zona = document.getElementById('zona-votacion');

  // Caso 1: No hay comicios activos en este horario (mockup 6)
  if (!res.puede_votar && res.motivo === 'SIN_COMICIOS_ACTIVOS') {
    zona.innerHTML = `
      <div class="nombre-votante">${res.persona.nombre_completo}</div>
      <hr class="divisor-sufragio">
      <p class="texto-sin-comicios">${res.mensaje}</p>
    `;
    return;
  }

  // Caso 2: El trabajador ya emitió su voto en este proceso
  if (!res.puede_votar && res.motivo === 'YA_SUFRAGO') {
    zona.innerHTML = `
      <div class="nombre-votante">${res.persona.nombre_completo}</div>
      <hr class="divisor-sufragio">
      <div class="mensaje-alerta">
        ${res.mensaje} (${res.proceso.objetivo})
      </div>
    `;
    return;
  }

  // Caso 3: Habilitado para votar (mockup 5)
  const botonesHtml = res.candidatos
    .map(
      (c) => `
      <button
        type="button"
        class="btn-candidato"
        data-candidato-id="${c.id}"
        data-candidato-nombre="${c.nombre_completo}"
      >
        <strong>${c.nombre_completo}</strong>
        <small>"${c.slogan}"</small>
      </button>
    `
    )
    .join('');

  zona.innerHTML = `
    <div class="nombre-votante">${res.persona.nombre_completo}</div>
    <hr class="divisor-sufragio">
    <div class="titulo-comicio-activo">${res.proceso.objetivo}</div>
    <div id="grid-botones-voto" class="grid-candidatos-voto">
      ${botonesHtml}
    </div>
  `;

  // Conectamos los clics en cada tarjeta de candidato
  document.getElementById('grid-botones-voto').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-candidato');
    if (!btn) return;

    const candidatoId = Number(btn.dataset.candidatoId);
    const candidatoNombre = btn.dataset.candidatoNombre;
    confirmarYRegistrarVoto(res.persona, candidatoId, candidatoNombre);
  });
}

/**
 * Solicita confirmación explícita, envía POST /api/sufragios y reinicia la UI tras votar.
 */
async function confirmarYRegistrarVoto(persona, candidatoId, candidatoNombre) {
  const confirmado = window.confirm(
    `¿Está seguro que desea emitir su voto por ${candidatoNombre}? Esta acción no se puede deshacer.`
  );

  if (!confirmado) return;

  try {
    const res = await apiFetch('/api/sufragios', {
      method: 'POST',
      body: JSON.stringify({
        dni: persona.dni,
        candidato_id: candidatoId
      })
    });

    // Reiniciamos la UI para el siguiente votante (tal como indica el mockup)
    document.getElementById('input-dni-sufragio').value = '';
    document.getElementById('zona-votacion').innerHTML = '';
    document.getElementById('input-dni-sufragio').focus();

    mostrarMensajeSufragio(
      `${res.mensaje} Gracias por participar, ${persona.nombre_completo}.`,
      'exito'
    );
  } catch (error) {
    mostrarMensajeSufragio(error.message, 'error');
  }
}

function mostrarMensajeSufragio(texto, tipo) {
  const div = document.getElementById('feedback-sufragio');
  const clase = tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error';
  div.innerHTML = `<div class="${clase}">${texto}</div>`;
}

function limpiarMensajeSufragio() {
  const div = document.getElementById('feedback-sufragio');
  if (div) div.innerHTML = '';
}