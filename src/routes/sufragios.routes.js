const express = require('express');
const router = express.Router();
const sufragiosController = require('../controllers/sufragios.controller');

router.get('/estado/:dni', sufragiosController.verificarEstadoSufragio);
router.post('/', sufragiosController.registrarSufragio);

module.exports = router;