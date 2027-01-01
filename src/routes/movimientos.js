const express = require('express');
const crearControlador = require('../controllers/movimientosController');
const { asincrono } = require('../middleware/errores');

module.exports = (Modelo) => {
    const router = express.Router();
    const controlador = crearControlador(Modelo);

    router.post('/', asincrono(controlador.crear));
    router.get('/', asincrono(controlador.listar));
    router.put('/:id', asincrono(controlador.actualizar));
    router.delete('/:id', asincrono(controlador.eliminar));

    return router;
};
