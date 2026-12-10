import { apiFetch } from './app.js';

// Estado en memoria del módulo
let listaTrabajadores = [];
let editandoId = null;
let paginaActual = 1;
const POR_PAGINA = 10;

/**
 * Carga la vista de Trabajadores (CRUD completo + paginación de 10 en 10).
 */
export async function cargarTrabajadores() {
  const contenedor = document.getElementById('contenido-trabajadores');
  paginaActual = 1;

  // Calculamos el rango válido de nacimiento (entre 18 y 100 años atrás)
  const hoy = new Date();
  const anioMax = hoy.getFullYear() - 18;
  const anioMin = hoy.getFullYear() - 100;
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  const fechaMax = `${anioMax}-${mes}-${dia}`;
  const fechaMin = `${anioMin}-${mes}-${dia}`;

  contenedor.innerHTML = `
    <div id="feedback-trabajadores"></div>

    <form id="form-trabajador" class="form-trabajador">
      <h3 id="titulo-form-trabajador">Registrar nuevo trabajador</h3>
      <div class="form-grid">
        <div class="campo">
          <label for="dni">DNI (8 dígitos)</label>
          <input type="text" id="dni" class="input" maxlength="8" pattern="\\d{8}" required placeholder="Ej: 71234567">
        </div>
        <div class="campo">
          <label for="apellidos">Apellidos</label>
          <input
            type="text"
            id="apellidos"
            class="input"
            minlength="2"
            maxlength="100"
            pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü\\s'\\-]{2,100}"
            title="Solo letras y espacios (mínimo 2 caracteres)"
            required
            placeholder="Ej: Ramos Palomino"
          >
        </div>
        <div class="campo">
          <label for="nombres">Nombres</label>
          <input
            type="text"
            id="nombres"
            class="input"
            minlength="2"
            maxlength="100"
            pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü\\s'\\-]{2,100}"
            title="Solo letras y espacios (mínimo 2 caracteres)"
            required
            placeholder="Ej: Omar Angel"
          >
        </div>
        <div class="campo">
          <label for="genero">Género</label>
          <select id="genero" class="select" required>
            <option value="M">Masculino (M)</option>
            <option value="F">Femenino (F)</option>
          </select>
        </div>
        <div class="campo">
          <label for="fecha_nacimiento">Fecha de nacimiento</label>
          <input type="date" id="fecha_nacimiento" class="input" min="${fechaMin}" max="${fechaMax}" required>
        </div>
        <div class="campo">
          <label for="tipo_contrato">Tipo de contrato</label>
          <select id="tipo_contrato" class="select" required>
            <option value="directo">Directo</option>
            <option value="tercero">Tercero</option>
          </select>
        </div>
      </div>

      <div class="acciones-form">
        <button type="submit" id="btn-guardar-trabajador" class="btn">Guardar trabajador</button>
        <button type="button" id="btn-cancelar-edicion" class="btn btn-secundario" style="display: none;">
          Cancelar edición
        </button>
      </div>
    </form>

    <div class="controles-fila">
      <input type="text" id="filtro-trabajadores" class="input" placeholder="Buscar por DNI, apellido o nombre..." style="width: 300px;">
      <span id="contador-trabajadores" style="color:#6b7280; font-size:0.9rem;"></span>
    </div>

    <div class="tabla-contenedor">
      <table class="tabla">
        <thead>
          <tr>
            <th>DNI</th>
            <th>Apellidos y Nombres</th>
            <th>Género</th>
            <th>Nacimiento</th>
            <th>Contrato</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tbody-trabajadores">
          <tr><td colspan="6">Cargando trabajadores...</td></tr>
        </tbody>
      </table>
    </div>

    <!-- Barra de paginación -->
    <div id="paginacion-trabajadores" class="paginacion"></div>
  `;

  document.getElementById('form-trabajador').addEventListener('submit', manejarEnvioFormulario);
  document.getElementById('btn-cancelar-edicion').addEventListener('click', resetearFormulario);

  // Al buscar, siempre volvemos a la página 1 para no quedar en una página vacía
  document.getElementById('filtro-trabajadores').addEventListener('input', (e) => {
    paginaActual = 1;
    renderizarTabla(e.target.value);
  });

  document.getElementById('tbody-trabajadores').addEventListener('click', manejarAccionTabla);

  // Delegación de eventos para los botones de paginación
  document.getElementById('paginacion-trabajadores').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pagina]');
    if (!btn || btn.disabled) return;

    paginaActual = Number(btn.dataset.pagina);
    const filtro = document.getElementById('filtro-trabajadores')?.value || '';
    renderizarTabla(filtro);
  });

  await recargarLista();
}

/**
 * Consulta GET /api/personas y actualiza la tabla.
 */
async function recargarLista() {
  try {
    const res = await apiFetch('/api/personas');
    listaTrabajadores = res.data;
    const filtro = document.getElementById('filtro-trabajadores')?.value || '';
    renderizarTabla(filtro);
  } catch (error) {
    mostrarFeedback(error.message, true);
  }
}

/**
 * Filtra, pagina de 10 en 10 y dibuja las filas en la tabla.
 */
function renderizarTabla(textoFiltro = '') {
  const tbody = document.getElementById('tbody-trabajadores');
  const contador = document.getElementById('contador-trabajadores');
  const termino = textoFiltro.trim().toLowerCase();

  const filtrados = listaTrabajadores.filter((p) => {
    const completo = `${p.dni} ${p.apellidos} ${p.nombres}`.toLowerCase();
    return completo.includes(termino);
  });

  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA) || 1;
  if (paginaActual > totalPaginas) paginaActual = totalPaginas;

  if (!filtrados.length) {
    contador.textContent = `Mostrando 0 de ${listaTrabajadores.length} trabajadores`;
    tbody.innerHTML = '<tr><td colspan="6">No se encontraron trabajadores.</td></tr>';
    renderizarPaginacion(0);
    return;
  }

  // Cortamos solo los 10 registros correspondientes a la página actual
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const fin = inicio + POR_PAGINA;
  const paginados = filtrados.slice(inicio, fin);

  contador.textContent = `Mostrando ${inicio + 1}–${Math.min(fin, filtrados.length)} de ${filtrados.length} trabajadores`;

  tbody.innerHTML = paginados
    .map(
      (p) => `
      <tr>
        <td><strong>${p.dni}</strong></td>
        <td>${p.apellidos}, ${p.nombres}</td>
        <td>${p.genero}</td>
        <td>${p.fecha_nacimiento}</td>
        <td><span class="badge badge-cerrado">${p.tipo_contrato}</span></td>
        <td>
          <button class="btn btn-sm btn-editar" data-accion="editar" data-id="${p.id}">Editar</button>
          <button class="btn btn-sm btn-peligro" data-accion="eliminar" data-id="${p.id}">Eliminar</button>
        </td>
      </tr>
    `
    )
    .join('');

  renderizarPaginacion(totalPaginas);
}

/**
 * Dibuja los botones: Anterior | 1 | 2 | 3 | Siguiente
 */
function renderizarPaginacion(totalPaginas) {
  const nav = document.getElementById('paginacion-trabajadores');

  // Si todo cabe en una sola página, ocultamos la barra
  if (totalPaginas <= 1) {
    nav.innerHTML = '';
    return;
  }

  let botonesHtml = `
    <button type="button" class="btn-pagina" data-pagina="${paginaActual - 1}" ${paginaActual === 1 ? 'disabled' : ''}>
      &laquo; Anterior
    </button>
  `;

  for (let i = 1; i <= totalPaginas; i++) {
    const activa = i === paginaActual ? 'activa' : '';
    botonesHtml += `
      <button type="button" class="btn-pagina ${activa}" data-pagina="${i}">
        ${i}
      </button>
    `;
  }

  botonesHtml += `
    <button type="button" class="btn-pagina" data-pagina="${paginaActual + 1}" ${paginaActual === totalPaginas ? 'disabled' : ''}>
      Siguiente &raquo;
    </button>
  `;

  nav.innerHTML = botonesHtml;
}

/**
 * Crea (POST) o actualiza (PUT) un trabajador según si editandoId tiene valor.
 */
async function manejarEnvioFormulario(e) {
  e.preventDefault();

  const payload = {
    dni: document.getElementById('dni').value.trim(),
    apellidos: document.getElementById('apellidos').value.trim(),
    nombres: document.getElementById('nombres').value.trim(),
    genero: document.getElementById('genero').value,
    fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
    tipo_contrato: document.getElementById('tipo_contrato').value
  };

  try {
    if (editandoId) {
      await apiFetch(`/api/personas/${editandoId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      mostrarFeedback('Trabajador actualizado correctamente.');
    } else {
      await apiFetch('/api/personas', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      mostrarFeedback('Trabajador registrado correctamente.');
    }

    resetearFormulario();
    await recargarLista();
  } catch (error) {
    mostrarFeedback(error.message, true);
  }
}

/**
 * Maneja los clics en los botones Editar y Eliminar de cualquier fila.
 */
async function manejarAccionTabla(e) {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const accion = btn.dataset.accion;
  const persona = listaTrabajadores.find((p) => p.id === id);
  if (!persona) return;

  if (accion === 'editar') {
    editandoId = id;
    document.getElementById('dni').value = persona.dni;
    document.getElementById('apellidos').value = persona.apellidos;
    document.getElementById('nombres').value = persona.nombres;
    document.getElementById('genero').value = persona.genero;
    document.getElementById('fecha_nacimiento').value = persona.fecha_nacimiento;
    document.getElementById('tipo_contrato').value = persona.tipo_contrato;

    document.getElementById('titulo-form-trabajador').textContent = `Editando trabajador (DNI: ${persona.dni})`;
    document.getElementById('btn-guardar-trabajador').textContent = 'Actualizar cambios';
    document.getElementById('btn-cancelar-edicion').style.display = 'inline-block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (accion === 'eliminar') {
    const confirmado = window.confirm(
      `¿Está seguro que desea eliminar a ${persona.apellidos}, ${persona.nombres} (DNI: ${persona.dni})?`
    );
    if (!confirmado) return;

    try {
      await apiFetch(`/api/personas/${id}`, { method: 'DELETE' });
      mostrarFeedback('Trabajador eliminado correctamente.');
      if (editandoId === id) resetearFormulario();
      await recargarLista();
    } catch (error) {
      mostrarFeedback(error.message, true);
    }
  }
}

function resetearFormulario() {
  editandoId = null;
  document.getElementById('form-trabajador').reset();
  document.getElementById('titulo-form-trabajador').textContent = 'Registrar nuevo trabajador';
  document.getElementById('btn-guardar-trabajador').textContent = 'Guardar trabajador';
  document.getElementById('btn-cancelar-edicion').style.display = 'none';
}

function mostrarFeedback(mensaje, esError = false) {
  const div = document.getElementById('feedback-trabajadores');
  div.innerHTML = `<div class="${esError ? 'mensaje-error' : 'mensaje-exito'}">${mensaje}</div>`;
  setTimeout(() => {
    if (div) div.innerHTML = '';
  }, 4000);
}