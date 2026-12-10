
function errorHandler(err, req, res, next) {
  console.error('Error capturado:', err);

  // Error de MySQL: registro duplicado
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

  // Error de MySQL: llave foránea inválida
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      ok: false,
      mensaje: 'El registro relacionado (proceso, persona o candidato) no existe.'
    });
  }

  // Si el error trae un código HTTP personalizado
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    mensaje: err.message || 'Error interno del servidor'
  });
}

module.exports = errorHandler;