const validar = require('../validation');
const { propios } = require('../utils/filtros');

// Ventas y gastos se manejan igual: la misma fábrica arma los dos controladores.
module.exports = (Modelo) => {
    // El dueño es parte de la búsqueda. Un registro ajeno da 404, igual que uno
    // que no existe, para no revelar que está.
    const buscarPropio = (req) =>
        Modelo.findOne({ where: { id: validar.id.parse(req.params.id), ...propios(req.usuario) } });

    return {
        async crear(req, res) {
            const datos = validar.movimiento.parse(req.body);
            // El dueño sale del token, nunca del cuerpo del pedido.
            const registro = await Modelo.create({ ...datos, usuario_id: req.usuario.id });
            res.status(201).json(registro);
        },

        async listar(req, res) {
            const filtro = validar.filtro.parse(req.query);
            const registros = await Modelo.findAll({
                where: propios(req.usuario, filtro),
                order: [['fecha', 'DESC'], ['id', 'DESC']]
            });
            res.json(registros);
        },

        async actualizar(req, res) {
            const datos = validar.movimiento.parse(req.body);
            const registro = await buscarPropio(req);
            if (!registro) return res.status(404).json({ error: 'Registro no encontrado' });

            await registro.update(datos);
            res.json(registro);
        },

        // Borrado lógico: la fila queda marcada y deja de aparecer.
        async eliminar(req, res) {
            const registro = await buscarPropio(req);
            if (!registro) return res.status(404).json({ error: 'Registro no encontrado' });

            await registro.update({ eliminado: true });
            res.json({ mensaje: 'Registro eliminado' });
        }
    };
};
