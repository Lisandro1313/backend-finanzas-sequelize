const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { corsOrigins } = require('./config');
const { sequelize, Venta, Gasto } = require('./models');
const { verificarToken } = require('./middleware/auth');
const limite = require('./middleware/limite');
const { asincrono, noEncontrado, manejarErrores } = require('./middleware/errores');
const rutasMovimientos = require('./routes/movimientos');

const app = express();

app.use(helmet());
app.use(cors({ origin: corsOrigins }));

app.get('/', (req, res) => {
    res.json({ mensaje: 'Microservicio de Ventas/Gastos funcionando' });
});

// Responde bien solo si la base también responde. Lo usa docker-compose.
app.get('/health', asincrono(async (req, res) => {
    await sequelize.authenticate();
    res.json({ estado: 'ok' });
}));

// De acá para abajo todo exige sesión. El cuerpo se lee recién después.
app.use(verificarToken, limite, express.json({ limit: '300kb' }));
app.use('/ventas', rutasMovimientos(Venta));
app.use('/gastos', rutasMovimientos(Gasto));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/import-json', require('./routes/import'));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
