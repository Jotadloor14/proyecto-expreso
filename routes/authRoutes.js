const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/registro', authController.registrarUsuario);
router.post('/login', authController.loginUsuario);
router.get('/choferes', authController.obtenerChoferes); // <-- NUEVA RUTA

module.exports = router;
