const path = require('path');
const express = require('express');
const helmet = require('helmet');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimit');

const app = express();

// 1. Seguridad: cabeceras HTTP seguras
app.use(helmet());

// 2. Middlewares globales con límite de tamaño de payload (evita saturación de memoria)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 3. Carpeta estática para el frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// 4. Todas las rutas de la API protegidas con el limitador anti-spam/DDoS
app.use('/api', apiLimiter, routes);

// 5. Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
});

// 6. Middleware de errores (siempre al final)
app.use(errorHandler);

module.exports = app;