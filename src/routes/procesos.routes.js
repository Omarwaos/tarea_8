const express = require('express');
const router = express.Router();
const procesosController = require('../controllers/procesos.controller');

router.get('/', procesosController.listarProcesos);
router.get('/actual/resultados', procesosController.obtenerResultados);
router.get('/:id/equipos', procesosController.obtenerEquiposPorProceso);
router.get('/:id/resultados', procesosController.obtenerResultados);

module.exports = router;