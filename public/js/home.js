import { apiFetch } from './app.js';

/**
 * Carga la vista Home:
 * 1. Trae la lista de procesos para llenar el selector inferior.
 * 2. Trae los resultados del proceso actual (o el elegido por el usuario).
 */
export async function cargarHome() {
  const contenedor = document.getElementById('contenido-home');
  contenedor.innerHTML = '<p>Cargando resultados...</p>';

  try {
    // Ejecutamos ambas consultas en paralelo para cargar más rápido
    const [resProcesos, resResultados] = await Promise.all([
      apiFetch('/api/procesos'),
      apiFetch('/api/procesos/actual/resultados')
    ]);

    renderizarEstructuraHome(contenedor, resProcesos.data, resResultados.data);
  } catch (error) {
    contenedor.innerHTML = `<div class="mensaje-error">${error.message}</div>`;
  }
}

/**
 * Construye el HTML base del Home y conecta el evento del desplegable de comicios.
 */
function renderizarEstructuraHome(contenedor, procesos, datosIniciales) {
  const procesoActualId = datosIniciales.proceso.id;

  const opcionesHtml = procesos
    .map((p) => {
      const etiqueta = p.activo ? `${p.objetivo} (Activo)` : `${p.objetivo} (${p.periodo})`;
      const selected = p.id === procesoActualId ? 'selected' : '';
      return `<option value="${p.id}" ${selected}>${etiqueta}</option>`;
    })
    .join('');

  contenedor.innerHTML = `
    <div id="bloque-resultados"></div>

    <div class="controles-fila" style="margin-top: 1.25rem; margin-bottom: 0;">
      <label for="select-comicios-home"><strong>Comicios pasados / historial:</strong></label>
      <select id="select-comicios-home" class="select">
        ${opcionesHtml}
      </select>
    </div>
  `;

  // Pintamos la tabla inicial
  renderizarTablaResultados(datosIniciales);

  // Al cambiar el selector, pedimos los resultados del proceso elegido
  const select = document.getElementById('select-comicios-home');
  select.addEventListener('change', async (e) => {
    const idProceso = e.target.value;
    try {
      const res = await apiFetch(`/api/procesos/${idProceso}/resultados`);
      renderizarTablaResultados(res.data);
    } catch (error) {
      document.getElementById('bloque-resultados').innerHTML =
        `<div class="mensaje-error">${error.message}</div>`;
    }
  });
}

/**
 * Pinta únicamente la cabecera del proceso y la tabla de Candidato / Puntos / %.
 */
function renderizarTablaResultados({ proceso, total_votos, resultados }) {
  const bloque = document.getElementById('bloque-resultados');

  const filasHtml = resultados.length
    ? resultados
        .map(
          (r) => `
        <tr>
          <td>
            <strong>${r.candidato}</strong><br>
            <small style="color:#6b7280;">"${r.slogan}"</small>
          </td>
          <td><strong>${r.puntos}</strong></td>
          <td>
            ${r.porcentaje}%
            <div class="barra-fondo">
              <div class="barra-relleno" style="width: ${r.porcentaje}%;"></div>
            </div>
          </td>
        </tr>`
        )
        .join('')
    : '<tr><td colspan="3">No hay candidatos registrados en este proceso.</td></tr>';

  bloque.innerHTML = `
    <div class="info-proceso">
      <div>
        <strong>${proceso.objetivo}</strong> &middot; Periodo ${proceso.periodo}
        <div style="font-size: 0.85rem; color: #6b7280;">
          Fecha: ${proceso.fecha_sufragio} (${proceso.hora_inicio} - ${proceso.hora_fin})
        </div>
      </div>
      <div>
        <span class="badge badge-activo">Total votos: ${total_votos}</span>
      </div>
    </div>

    <div class="tabla-contenedor">
      <table class="tabla">
        <thead>
          <tr>
            <th>Candidato</th>
            <th>Puntos</th>
            <th>%</th>
          </tr>
        </thead>
        <tbody>
          ${filasHtml}
        </tbody>
      </table>
    </div>
  `;
}