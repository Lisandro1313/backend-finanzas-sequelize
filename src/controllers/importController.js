const { Venta, Gasto } = require('../models');
const validar = require('../validation');

exports.importarJSON = async (req, res) => {
    // Si una fila está mal, se rechaza toda la importación.
    const { tipo, datos } = validar.importacion.parse(req.body);
    const Modelo = tipo === 'ventas' ? Venta : Gasto;

    const registros = await Modelo.bulkCreate(
        datos.map((fila) => ({ ...fila, usuario_id: req.usuario.id }))
    );

    res.status(201).json({
        mensaje: `${registros.length} registros importados correctamente`,
        registros
    });
};
