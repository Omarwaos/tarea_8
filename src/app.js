const path = require('path');
const express = require('express');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// 1. Middlewares globales para leer JSON y datos de formularios en req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Carpeta estática para el frontend (cuando agregues public/ más adelante)
app.use(express.static(path.join(__dirname, '..', 'public')));

// 3. Todas las rutas de la API vivirán bajo /api
app.use('/api', routes);

// 4. Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
});

// 5. Middleware de errores (siempre debe ir al final de todos los app.use)
app.use(errorHandler);

module.exports = app;