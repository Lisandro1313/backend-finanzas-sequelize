const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { asincrono } = require('../middleware/errores');

const router = express.Router();

router.get('/resumen', asincrono(dashboardController.resumen));
router.get('/line-chart', asincrono(dashboardController.lineChart));

module.exports = router;
