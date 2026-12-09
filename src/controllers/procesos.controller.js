const db = require('../config/db');

/**
 * Helper: devuelve la fecha (YYYY-MM-DD) y hora (HH:MM:SS) local del servidor.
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
 * GET /api/procesos
 * Lista todos los procesos indicando si cada uno está activo en este momento.
 */
async function listarProcesos(req, res, next) {
  try {
    const { fechaActual, horaActual } = obtenerFechaHoraLocal();
    const procesos = await db('procesos').select('*').orderBy('fecha_sufragio', 'desc');

    // Agregamos una bandera calculada "activo" para que el frontend sepa cuál es el vigente
    const data = procesos.map((p) => ({
      ...p,
      activo:
        p.fecha_sufragio === fechaActual &&
        horaActual >= p.hora_inicio &&
        horaActual <= p.hora_fin
    }));

    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/procesos/:id/equipos
 * Devuelve el proceso con sus candidatos y las propuestas de cada uno (para la vista "Equipos").
 */
async function obtenerEquiposPorProceso(req, res, next) {
  try {
    const { id } = req.params;

    const proceso = await db('procesos').where({ id }).first();
    if (!proceso) {
      return res.status(404).json({ ok: false, mensaje: 'Proceso de elección no encontrado.' });
    }

    // Traemos los candidatos haciendo JOIN con personas para obtener sus nombres completos
    const candidatos = await db('candidatos as c')
      .join('personas as p', 'c.persona_id', 'p.id')
      .where('c.proceso_id', id)
      .select(
        'c.id',
        'c.slogan',
        'p.id as persona_id',
        'p.dni',
        'p.nombres',
        'p.apellidos'
      );

    // Traemos todas las propuestas de esos candidatos en una sola consulta (evita consultas N+1)
    const candidatoIds = candidatos.map((c) => c.id);
    const propuestas = candidatoIds.length
      ? await db('propuestas').whereIn('candidato_id', candidatoIds).select('id', 'candidato_id', 'descripcion')
      : [];

    // Agrupamos cada lista de propuestas dentro de su candidato correspondiente
    const candidatosConPropuestas = candidatos.map((c) => ({
      ...c,
      nombre_completo: `${c.nombres} ${c.apellidos}`,
      propuestas: propuestas.filter((pr) => pr.candidato_id === c.id)
    }));

    res.json({
      ok: true,
      data: {
        proceso,
        candidatos: candidatosConPropuestas
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/procesos/:id/resultados
 * Calcula la "Tabla de resumen" (Candidato, Puntos, %) para el Home.
 * Si se llama sin ID (GET /api/procesos/activo/resultados), busca el proceso activo o el más reciente.
 */
async function obtenerResultados(req, res, next) {
  try {
    let proceso;

    if (req.params.id) {
      proceso = await db('procesos').where({ id: req.params.id }).first();
    } else {
      // Buscamos primero si hay un proceso activo ahora; si no, mostramos el más reciente
      const { fechaActual, horaActual } = obtenerFechaHoraLocal();
      proceso = await db('procesos')
        .where('fecha_sufragio', fechaActual)
        .andWhere('hora_inicio', '<=', horaActual)
        .andWhere('hora_fin', '>=', horaActual)
        .first();

      if (!proceso) {
        proceso = await db('procesos').orderBy('fecha_sufragio', 'desc').first();
      }
    }

    if (!proceso) {
      return res.status(404).json({ ok: false, mensaje: 'No existen procesos registrados.' });
    }

    // LEFT JOIN con sufragios: así los candidatos con 0 votos también aparecen en la tabla
    const conteo = await db('candidatos as c')
      .join('personas as p', 'c.persona_id', 'p.id')
      .leftJoin('sufragios as s', 'c.id', 's.candidato_id')
      .where('c.proceso_id', proceso.id)
      .groupBy('c.id', 'c.slogan', 'p.nombres', 'p.apellidos')
      .select(
        'c.id as candidato_id',
        'c.slogan',
        'p.nombres',
        'p.apellidos',
        db.raw('COUNT(s.id) as puntos')
      )
      .orderBy('puntos', 'desc');

    // Sumamos el total de votos para calcular el porcentaje de cada candidato
    const totalVotos = conteo.reduce((acc, item) => acc + Number(item.puntos), 0);

    const resultados = conteo.map((item) => {
      const puntos = Number(item.puntos);
      const porcentaje = totalVotos > 0 ? Number(((puntos / totalVotos) * 100).toFixed(2)) : 0;

      return {
        candidato_id: item.candidato_id,
        candidato: `${item.nombres} ${item.apellidos}`,
        slogan: item.slogan,
        puntos,
        porcentaje
      };
    });

    res.json({
      ok: true,
      data: {
        proceso,
        total_votos: totalVotos,
        resultados
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarProcesos,
  obtenerEquiposPorProceso,
  obtenerResultados
};