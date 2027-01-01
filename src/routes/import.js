const express = require('express');
const importController = require('../controllers/importController');
const { asincrono } = require('../middleware/errores');

const router = express.Router();

router.post('/', asincrono(importController.importarJSON));

module.exports = router;
