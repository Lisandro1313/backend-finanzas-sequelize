const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

// El token lo firma backend-auth-drizzle. Acá solo se comprueba con el mismo secreto,
// sin consultar al otro servicio en cada pedido.
const verificarToken = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization || '').split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Falta iniciar sesión' });
    }

    try {
        // Se fija el algoritmo para no aceptar el que proponga el token.
        req.usuario = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    } catch {
        return res.status(401).json({ error: 'La sesión no es válida o venció' });
    }

    next();
};

module.exports = { verificarToken };
