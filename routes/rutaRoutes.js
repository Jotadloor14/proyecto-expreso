const express = require('express');
const router = express.Router();
const rutaController = require('../controllers/rutaController');

router.post('/', rutaController.crearRuta);
router.get('/', rutaController.obtenerRutas);

module.exports = router;
