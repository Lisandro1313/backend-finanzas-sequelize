const { port } = require('./config');
const { sequelize } = require('./models');
const app = require('./app');

sequelize.authenticate()
    .then(() => {
        app.listen(port, () => console.log(`Servidor corriendo en puerto ${port}`));
    })
    .catch((error) => {
        console.error('No se pudo conectar a la base de datos:', error.message);
        process.exit(1);
    });
