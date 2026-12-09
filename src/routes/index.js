const express = require('express');
const router = express.Router();

const personasRoutes = require('./personas.routes');
const procesosRoutes = require('./procesos.routes');
const sufragiosRoutes = require('./sufragios.routes');

// Ruta rápida de verificación para comprobar que la API responde
router.get('/health', (req, res) => {
  res.json({ ok: true, mensaje: 'API GRUPOJAVAL funcionando correctamente' });
});

// Agrupamos cada módulo bajo su propio prefijo
router.use('/personas', personasRoutes);
router.use('/procesos', procesosRoutes);
router.use('/sufragios', sufragiosRoutes);

module.exports = router;