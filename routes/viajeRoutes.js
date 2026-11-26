const express = require('express');
const router = express.Router();
const viajeController = require('../controllers/viajeController');

router.post('/iniciar', viajeController.iniciarViaje);
router.put('/:viajeId/firmar', viajeController.registrarFirmaPasajero);
router.put('/:viajeId/terminar', viajeController.terminarViaje);
router.get('/historial', viajeController.obtenerHistorialViajes);

module.exports = router;
