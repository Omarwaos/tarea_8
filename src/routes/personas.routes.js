const express = require('express');
const router = express.Router();
const personasController = require('../controllers/personas.controller');

// IMPORTANTE: la ruta específica /dni/:dni debe ir ANTES de /:id
// para que Express no confunda la palabra "dni" con un parámetro :id.
router.get('/', personasController.listarPersonas);
router.get('/dni/:dni', personasController.obtenerPersonaPorDni);
router.get('/:id', personasController.obtenerPersonaPorId);
router.post('/', personasController.crearPersona);
router.put('/:id', personasController.actualizarPersona);
router.delete('/:id', personasController.eliminarPersona);

module.exports = router;