import { apiFetch } from './app.js';

/**
 * Carga la vista Equipos:
 * Lista los comicios en un desplegable y permite consultar sus candidatos y propuestas.
 */
export async function cargarEquipos() {
  const contenedor = document.getElementById('contenido-equipos');
  contenedor.innerHTML = '<p>Cargando comicios...</p>';

  try {
    const resProcesos = await apiFetch('/api/procesos');
    const procesos = resProcesos.data;

    if (!procesos.length) {
      contenedor.innerHTML = '<p>No hay procesos de elección registrados.</p>';
      return;
    }

    const opcionesHtml = procesos
      .map((p) => `<option value="${p.id}">${p.objetivo} (${p.periodo})</option>`)
      .join('');

    contenedor.innerHTML = `
      <div class="controles-fila">
        <label for="select-comicios-equipos"><strong>Comicios:</strong></label>
        <select id="select-comicios-equipos" class="select">
          ${opcionesHtml}
        </select>
      </div>
      <div id="grid-candidatos-equipos"></div>
    `;

    const select = document.getElementById('select-comicios-equipos');
    select.addEventListener('change', () => mostrarEquiposDeProceso(select.value));



    // Cargamos automáticamente el primer comicio para que la pantalla no salga vacía
    await mostrarEquiposDeProceso(select.value);
  } catch (error) {
    contenedor.innerHTML = `<div class="mensaje-error">${error.message}</div>`;
  }
}

/**
 * Consulta GET /api/procesos/:id/equipos y dibuja una tarjeta por cada candidato.
 */
async function mostrarEquiposDeProceso(procesoId) {
  const grid = document.getElementById('grid-candidatos-equipos');
  grid.innerHTML = '<p>Cargando candidatos y propuestas...</p>';

  try {
    const res = await apiFetch(`/api/procesos/${procesoId}/equipos`);
    const { candidatos } = res.data;

    if (!candidatos.length) {
      grid.innerHTML = '<p>Este comicio aún no tiene candidatos registrados.</p>';
      return;
    }

    const tarjetasHtml = candidatos
      .map((c) => {
        const propuestasHtml = c.propuestas
          .map((pr) => `<li>${pr.descripcion}</li>`)
          .join('');

        return `
          <article class="card-equipo">
            <h3>${c.nombre_completo}</h3>
            <p class="slogan">"${c.slogan}"</p>
            <hr>
            <ul class="lista-propuestas">
              ${propuestasHtml}
            </ul>
          </article>
        `;
      })
      .join('');

    grid.innerHTML = `<div class="grid-equipos">${tarjetasHtml}</div>`;
  } catch (error) {
    grid.innerHTML = `<div class="mensaje-error">${error.message}</div>`;
  }
}