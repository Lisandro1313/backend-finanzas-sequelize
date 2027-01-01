const { rateLimit } = require('express-rate-limit');

// Va después de verificarToken: cuenta por persona, no por dirección IP.
module.exports = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    keyGenerator: (req) => String(req.usuario.id),
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiados pedidos. Esperá unos minutos.' }
});
