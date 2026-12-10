const rateLimit = require('express-rate-limit');


// Límite general para toda la API:
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    mensaje: 'Demasiadas peticiones desde esta IP. Intenta nuevamente en unos minutos.'
  }
});

module.exports = { apiLimiter };