require('dotenv').config();

// La usan tanto la app (src/models) como sequelize-cli para las migraciones.
const config = process.env.DATABASE_URL
    ? {
        use_env_variable: 'DATABASE_URL',
        dialect: 'postgres',
        logging: false,
        dialectOptions: {
            ssl: {
                require: true,
                // Siempre cifrado. Verificar el certificado es opcional porque
                // algunos servicios usan uno propio.
                rejectUnauthorized: process.env.DB_SSL_VERIFY === 'true'
            }
        }
    }
    : {
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'finanzas_db',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false
    };

// sequelize-cli busca la configuración según NODE_ENV.
module.exports = { development: config, test: config, production: config };
