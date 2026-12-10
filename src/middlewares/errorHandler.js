/**
 * Middleware centralizado de manejo de errores.
 * En Express, un middleware con 4 parámetros (err, req, res, next)
 * captura automáticamente cualquier error enviado con next(err).
 */
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err);

  // Error de MySQL: registro duplicado (ej. DNI repetido o voto duplicado en el mismo proceso)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok: false,
      mensaje: 'Ya existe un registro duplicado con esos datos (DNI o voto repetido).'
    });
  }

  // Error de MySQL: intentar eliminar un registro referenciado por otra tabla
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      ok: false,
      mensaje: 'No se puede eliminar este registro porque tiene votos o candidaturas asociadas.'
    });
  }

  // Error de MySQL: llave foránea inválida (ej. enviar un proceso_id o candidato_id que no existe)
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      ok: false,
      mensaje: 'El registro relacionado (proceso, persona o candidato) no existe.'
    });
  }

  // Si el error trae un código HTTP personalizado (ej. 400, 404), lo usamos; si no, 500
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    mensaje: err.message || 'Error interno del servidor'
  });
}

module.exports = errorHandler;