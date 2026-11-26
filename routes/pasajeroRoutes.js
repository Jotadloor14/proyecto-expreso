const express = require('express');
const router = express.Router();
const pasajeroController = require('../controllers/pasajeroController');

router.post('/', pasajeroController.crearPasajero);
router.post('/importar', pasajeroController.importarPasajerosMasivo);
router.get('/', pasajeroController.obtenerPasajeros);

module.exports = router;
