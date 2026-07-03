const express = require('express');
const ConfiguracionController = require('./ConfiguracionController');
const authMiddleware = require('../../../shared/middlewares/auth.middleware');
const roleMiddleware = require('../../../shared/middlewares/role.middleware');

const router = express.Router();
const configuracionController = new ConfiguracionController();

router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

router.get('/backups', (req, res) => configuracionController.listarBackups(req, res));
router.post('/backups/crear', (req, res) => configuracionController.crearBackup(req, res));
router.get('/backups/descargar/:nombre', (req, res) => configuracionController.descargarBackup(req, res));

router.get('/publica', (req, res) => configuracionController.getConfiguracionPublica(req, res));
router.put('/publica', (req, res) => configuracionController.updateConfiguracionPublica(req, res));

module.exports = router;
