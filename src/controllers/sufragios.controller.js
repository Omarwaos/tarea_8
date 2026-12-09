const db = require('../config/db');

/**
 * Helper: devuelve la fecha y hora local actual del servidor.
 */
function obtenerFechaHoraLocal() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');

  const horas = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const segundos = String(ahora.getSeconds()).padStart(2, '0');

  return {
    fechaActual: `${anio}-${mes}-${dia}`,
    horaActual: `${horas}:${minutos}:${segundos}`
  };
}

/**
 * Helper: busca el proceso de elección que esté habilitado en este exacto día y hora.
 */
async function buscarProcesoActivo() {
  const { fechaActual, horaActual } = obtenerFechaHoraLocal();

  return db('procesos')
    .where('fecha_sufragio', fechaActual)
    .andWhere('hora_inicio', '<=', horaActual)
    .andWhere('hora_fin', '>=', horaActual)
    .first();
}

/**
 * GET /api/sufragios/estado/:dni
 * Paso 1 del mockup de Sufragio:
 * - Valida que el DNI exista en el padrón.
 * - Verifica si hay un comicio activo ahora.
 * - Verifica si el trabajador ya sufragó en ese comicio.
 * - Devuelve la lista de candidatos para votar (si está habilitado).
 */
async function verificarEstadoSufragio(req, res, next) {
  try {
    const { dni } = req.params;

    // 1. Buscar trabajador por DNI
    const persona = await db('personas').where({ dni }).first();
    if (!persona) {
      return res.status(404).json({
        ok: false,
        mensaje: 'No se encontró ningún trabajador con el DNI ingresado.'
      });
    }

    const nombreFormato = `${persona.apellidos}, ${persona.nombres}`;

    // 2. Verificar si existe un comicio activo en este momento
    const procesoActivo = await buscarProcesoActivo();
    if (!procesoActivo) {
      return res.json({
        ok: true,
        puede_votar: false,
        motivo: 'SIN_COMICIOS_ACTIVOS',
        mensaje: 'No existen comicios activos en este momento',
        persona: { id: persona.id, dni: persona.dni, nombre_completo: nombreFormato }
      });
    }

    // 3. Verificar si la persona ya sufragó en el proceso activo
    const votoExistente = await db('sufragios')
      .where({ proceso_id: procesoActivo.id, persona_id: persona.id })
      .first();

    if (votoExistente) {
      return res.json({
        ok: true,
        puede_votar: false,
        motivo: 'YA_SUFRAGO',
        mensaje: 'El trabajador ya emitió su voto en este proceso de elección.',
        persona: { id: persona.id, dni: persona.dni, nombre_completo: nombreFormato },
        proceso: procesoActivo
      });
    }

    // 4. Traer los candidatos del proceso activo para mostrarlos en pantalla
    const candidatos = await db('candidatos as c')
      .join('personas as p', 'c.persona_id', 'p.id')
      .where('c.proceso_id', procesoActivo.id)
      .select('c.id', 'c.slogan', 'p.nombres', 'p.apellidos');

    res.json({
      ok: true,
      puede_votar: true,
      persona: { id: persona.id, dni: persona.dni, nombre_completo: nombreFormato },
      proceso: procesoActivo,
      candidatos: candidatos.map((c) => ({
        id: c.id,
        nombre_completo: `${c.nombres} ${c.apellidos}`,
        slogan: c.slogan
      }))
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/sufragios
 * Paso 2 del mockup de Sufragio:
 * Registra el voto validando nuevamente horario activo, candidato válido y voto único.
 * Body esperado: { "dni": "77885500", "candidato_id": 8 }
 */
async function registrarSufragio(req, res, next) {
  try {
    const { dni, candidato_id } = req.body;

    if (!dni || !candidato_id) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe enviar el DNI del trabajador y el ID del candidato.'
      });
    }

    // 1. Validar que el trabajador exista
    const persona = await db('personas').where({ dni }).first();
    if (!persona) {
      return res.status(404).json({ ok: false, mensaje: 'Trabajador no encontrado.' });
    }

    // 2. Validar que siga habiendo un proceso activo en este instante
    const procesoActivo = await buscarProcesoActivo();
    if (!procesoActivo) {
      return res.status(400).json({
        ok: false,
        mensaje: 'No existen comicios activos en este momento.'
      });
    }

    // 3. Validar que el candidato realmente pertenezca al proceso activo
    const candidato = await db('candidatos')
      .where({ id: candidato_id, proceso_id: procesoActivo.id })
      .first();

    if (!candidato) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El candidato seleccionado no pertenece al proceso activo.'
      });
    }

    // 4. Validar que el trabajador no haya votado antes en este proceso
    const votoExistente = await db('sufragios')
      .where({ proceso_id: procesoActivo.id, persona_id: persona.id })
      .first();

    if (votoExistente) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Este trabajador ya registró su voto en el proceso actual.'
      });
    }

    // 5. Registrar el voto
    const [id] = await db('sufragios').insert({
      proceso_id: procesoActivo.id,
      persona_id: persona.id,
      candidato_id: candidato.id
    });

    res.status(201).json({
      ok: true,
      mensaje: '¡Sufragio registrado exitosamente!',
      data: {
        id,
        proceso_id: procesoActivo.id,
        persona_id: persona.id,
        candidato_id: candidato.id
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  verificarEstadoSufragio,
  registrarSufragio
};