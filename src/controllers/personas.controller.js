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
 * Valida los datos de un trabajador antes de guardar o actualizar.
 * Devuelve un mensaje de error si algo falla, o null si todo es válido.
 */
function validarDatosPersona({ dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato }) {
  // 1. DNI: exactamente 8 dígitos
  if (!/^\d{8}$/.test(dni)) {
    return 'El DNI debe contener exactamente 8 dígitos numéricos.';
  }

  // 2. Apellidos y Nombres: solo letras (incluye tildes y ñ), espacios y mínimo 2 caracteres
  const regexTexto = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]{2,100}$/;
  if (!regexTexto.test(apellidos.trim())) {
    return 'Los apellidos solo pueden contener letras y deben tener al menos 2 caracteres.';
  }
  if (!regexTexto.test(nombres.trim())) {
    return 'Los nombres solo pueden contener letras y deben tener al menos 2 caracteres.';
  }

  // 3. Género y tipo de contrato válidos
  if (!['M', 'F'].includes(genero)) {
    return 'El género debe ser M o F.';
  }
  if (!['directo', 'tercero'].includes(tipo_contrato)) {
    return 'El tipo de contrato debe ser directo o tercero.';
  }

  // 4. Fecha de nacimiento: formato YYYY-MM-DD y edad laboral coherente (entre 18 y 100 años)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha_nacimiento)) {
    return 'La fecha de nacimiento no tiene un formato válido.';
  }

  const [anio, mes, dia] = fecha_nacimiento.split('-').map(Number);
  const fechaNac = new Date(anio, mes - 1, dia);
  const hoy = new Date();

  // Comprueba que la fecha exista realmente (evita cosas como 2000-02-31)
  if (
    fechaNac.getFullYear() !== anio ||
    fechaNac.getMonth() !== mes - 1 ||
    fechaNac.getDate() !== dia
  ) {
    return 'La fecha de nacimiento no es una fecha real.';
  }

  // Calculamos la edad exacta
  let edad = hoy.getFullYear() - anio;
  const yaCumplio =
    hoy.getMonth() > mes - 1 || (hoy.getMonth() === mes - 1 && hoy.getDate() >= dia);
  if (!yaCumplio) edad--;

  if (edad < 18 || edad > 100) {
    return 'El trabajador debe tener entre 18 y 100 años de edad.';
  }

  return null;
}

/**
 * POST /api/personas
 * Registra un nuevo trabajador validando campos obligatorios y reglas de negocio.
 */
async function crearPersona(req, res, next) {
  try {
    const { dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato } = req.body;

    if (!dni || !apellidos || !nombres || !genero || !fecha_nacimiento || !tipo_contrato) {
      return res.status(400).json({ ok: false, mensaje: 'Todos los campos son obligatorios.' });
    }

    const errorValidacion = validarDatosPersona({
      dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato
    });
    if (errorValidacion) {
      return res.status(400).json({ ok: false, mensaje: errorValidacion });
    }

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

    const datosFinales = {
      dni: dni ?? existe.dni,
      apellidos: apellidos !== undefined ? apellidos.trim() : existe.apellidos,
      nombres: nombres !== undefined ? nombres.trim() : existe.nombres,
      genero: genero ?? existe.genero,
      fecha_nacimiento: fecha_nacimiento ?? existe.fecha_nacimiento,
      tipo_contrato: tipo_contrato ?? existe.tipo_contrato
    };

    const errorValidacion = validarDatosPersona(datosFinales);
    if (errorValidacion) {
      return res.status(400).json({ ok: false, mensaje: errorValidacion });
    }

    await db('personas').where({ id }).update(datosFinales);

    // Esta era la línea que faltaba para devolver el registro actualizado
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
/**
 * DELETE /api/personas/:id
 * Elimina un trabajador solo si no tiene votos ni candidaturas registradas.
 */
async function eliminarPersona(req, res, next) {
  try {
    const { id } = req.params;

    // Verificamos si el trabajador tiene historial electoral
    const [tieneVotos, esCandidato] = await Promise.all([
      db('sufragios').where({ persona_id: id }).first(),
      db('candidatos').where({ persona_id: id }).first()
    ]);

    if (tieneVotos || esCandidato) {
      return res.status(409).json({
        ok: false,
        mensaje: 'No se puede eliminar este trabajador porque ya tiene votos o candidaturas registradas.'
      });
    }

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