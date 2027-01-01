require('dotenv').config();

const jwtSecret = process.env.JWT_SECRET || '';

// Con un secreto corto o conocido, cualquiera podría fabricar un token válido.
if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres (el mismo del servicio de autenticación)');
}

// La web publicada queda permitida por defecto; CORS_ORIGIN reemplaza la lista.
const origenesPorDefecto = 'http://localhost:3000,https://frontend-finanzas-phi.vercel.app';

module.exports = {
    port: process.env.PORT || 3001,
    jwtSecret,
    corsOrigins: (process.env.CORS_ORIGIN || origenesPorDefecto).split(',').map((o) => o.trim())
};
