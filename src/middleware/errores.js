const { ZodError } = require('zod');

// Express 4 no atrapa los errores de funciones async: esto los pasa a manejarErrores.
const asincrono = (handler) => (req, res, next) => {
    handler(req, res).catch(next);
};

const noEncontrado = (req, res) => {
    res.status(404).json({ error: 'La ruta no existe' });
};

// Express reconoce este middleware como manejador de errores por sus 4 parámetros.
const manejarErrores = (error, req, res, next) => {
    if (error instanceof ZodError) {
        return res.status(400).json({ error: error.issues[0].message });
    }

    // Errores de express.json(): JSON mal formado (400) o demasiado grande (413).
    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({ error: 'El pedido no es válido' });
    }

    // El detalle queda en el registro del servidor, no en la respuesta.
    console.error(error);
    res.status(500).json({ error: 'Error interno. Probá de nuevo en un rato.' });
};

module.exports = { asincrono, noEncontrado, manejarErrores };
