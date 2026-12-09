const db = require('../config/db');

/**
 * GET /api/personas
 * Lista todos los trabajadores ordenados alfabéticamente por apellidos y nombres.
 */
async function listarPersonas(req, res, next) {
  try {
    const personas = await db('personas')
      .select('*')
      .orderBy('apellidos', 'asc')
      .orderBy('nombres', 'asc');

    res.json({ ok: true, data: personas });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/personas/:id
 * Obtiene un trabajador específico por su ID.
 */
async function obtenerPersonaPorId(req, res, next) {
  try {
    const { id } = req.params;
    const persona = await db('personas').where({ id }).first();

    if (!persona) {
      return res.status(404).json({ ok: false, mensaje: 'Trabajador no encontrado.' });
    }

    res.json({ ok: true, data: persona });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/personas/dni/:dni
 * Busca un trabajador por su número de DNI (útil para consultas rápidas).
 */
async function obtenerPersonaPorDni(req, res, next) {
  try {
    const { dni } = req.params;
    const persona = await db('personas').where({ dni }).first();

    if (!persona) {
      return res.status(404).json({ ok: false, mensaje: 'No existe un trabajador con ese DNI.' });
    }

    res.json({ ok: true, data: persona });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/personas
 * Registra un nuevo trabajador validando campos obligatorios y formato de DNI.
 */
async function crearPersona(req, res, next) {
  try {
    const { dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato } = req.body;

    // Validación básica de campos obligatorios
    if (!dni || !apellidos || !nombres || !genero || !fecha_nacimiento || !tipo_contrato) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Todos los campos son obligatorios.'
      });
    }

    // Validamos que el DNI tenga exactamente 8 dígitos numéricos
    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El DNI debe contener exactamente 8 dígitos numéricos.'
      });
    }

    // insert() en MySQL devuelve un arreglo con el ID autogenerado: [nuevoId]
    const [id] = await db('personas').insert({
      dni,
      apellidos: apellidos.trim(),
      nombres: nombres.trim(),
      genero,
      fecha_nacimiento,
      tipo_contrato
    });

    const nuevaPersona = await db('personas').where({ id }).first();

    res.status(201).json({
      ok: true,
      mensaje: 'Trabajador registrado correctamente.',
      data: nuevaPersona
    });
  } catch (error) {
    // Si el DNI ya existe, MySQL lanza ER_DUP_ENTRY y errorHandler responde 409 automáticamente
    next(error);
  }
}

/**
 * PUT /api/personas/:id
 * Actualiza los datos de un trabajador existente.
 */
async function actualizarPersona(req, res, next) {
  try {
    const { id } = req.params;
    const { dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato } = req.body;

    const existe = await db('personas').where({ id }).first();
    if (!existe) {
      return res.status(404).json({ ok: false, mensaje: 'Trabajador no encontrado.' });
    }

    if (dni && !/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El DNI debe contener exactamente 8 dígitos numéricos.'
      });
    }

    await db('personas')
      .where({ id })
      .update({
        dni: dni ?? existe.dni,
        apellidos: apellidos ? apellidos.trim() : existe.apellidos,
        nombres: nombres ? nombres.trim() : existe.nombres,
        genero: genero ?? existe.genero,
        fecha_nacimiento: fecha_nacimiento ?? existe.fecha_nacimiento,
        tipo_contrato: tipo_contrato ?? existe.tipo_contrato
      });

    const actualizada = await db('personas').where({ id }).first();

    res.json({
      ok: true,
      mensaje: 'Trabajador actualizado correctamente.',
      data: actualizada
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/personas/:id
 * Elimina un trabajador por ID.
 */
async function eliminarPersona(req, res, next) {
  try {
    const { id } = req.params;
    const eliminados = await db('personas').where({ id }).del();

    if (!eliminados) {
      return res.status(404).json({ ok: false, mensaje: 'Trabajador no encontrado.' });
    }

    res.json({ ok: true, mensaje: 'Trabajador eliminado correctamente.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarPersonas,
  obtenerPersonaPorId,
  obtenerPersonaPorDni,
  crearPersona,
  actualizarPersona,
  eliminarPersona
};