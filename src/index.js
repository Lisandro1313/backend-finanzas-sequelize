require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');
const { verificarToken } = require('./middleware/auth');

if (!process.env.JWT_SECRET) {
    console.error('Falta la variable JWT_SECRET (la misma que usa el servicio de autenticación)');
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/ventas', verificarToken, require('./routes/ventas'));
app.use('/gastos', verificarToken, require('./routes/gastos'));
app.use('/dashboard', verificarToken, require('./routes/dashboard'));
app.use('/import-json', verificarToken, require('./routes/import'));

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ mensaje: 'Microservicio de Ventas/Gastos funcionando' });
});

// Sincronizar base de datos y arrancar servidor
db.sequelize.authenticate()
    .then(() => {
        console.log('Conexión a la base de datos exitosa');
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en puerto ${PORT}`);
        });
    })
    .catch(err => {
        console.error('No se pudo conectar a la base de datos:', err);
    });
