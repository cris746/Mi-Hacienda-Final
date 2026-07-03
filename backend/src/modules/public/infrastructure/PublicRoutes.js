const express = require('express');
const PublicController = require('./PublicController');

const router = express.Router();
const publicController = new PublicController();

// RUTAS PÚBLICAS SIN AUTENTICACIÓN
router.get('/animales', publicController.getAnimalesPublicos.bind(publicController));
router.get('/configuracion', publicController.getConfiguracionPublica.bind(publicController));

module.exports = router;
