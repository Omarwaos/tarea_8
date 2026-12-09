const rateLimit = require('express-rate-limit');

/**
 * Límite general para toda la API:
 * Permite máximo 100 peticiones por IP cada 15 minutos.
 * Si alguien intenta saturar el servidor (DDoS básico / spam), lo bloquea con HTTP 429.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,                 // Máximo 100 peticiones por IP en esa ventana
  standardHeaders: true,    // Devuelve info del límite en los headers estándar
  legacyHeaders: false,     // Desactiva headers antiguos
  message: {
    ok: false,
    mensaje: 'Demasiadas peticiones desde esta IP. Intenta nuevamente en unos minutos.'
  }
});

module.exports = { apiLimiter };