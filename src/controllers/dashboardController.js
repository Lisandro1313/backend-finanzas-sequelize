const { Venta, Gasto, sequelize } = require('../models');
const validar = require('../validation');
const { propios } = require('../utils/filtros');
const { aCentavos, aTexto } = require('../utils/dinero');

// Suma los montos agrupados por una columna. Suma PostgreSQL, que es exacto con DECIMAL.
const sumarPor = (Modelo, columna, where) =>
    Modelo.findAll({
        where,
        attributes: [columna, [sequelize.fn('SUM', sequelize.col('monto')), 'total']],
        group: [columna],
        raw: true
    });

const porFecha = (a, b) => a.fecha.localeCompare(b.fecha);
const porTotal = (a, b) => aCentavos(b.total) - aCentavos(a.total);

// Totales por día, para el gráfico.
exports.lineChart = async (req, res) => {
    const filtro = validar.filtro.parse(req.query);
    const where = propios(req.usuario, filtro.mes || filtro.periodo ? filtro : { periodo: 'mes' });

    const [ventas, gastos] = await Promise.all([
        sumarPor(Venta, 'fecha', where),
        sumarPor(Gasto, 'fecha', where)
    ]);

    res.json({ ventas: ventas.sort(porFecha), gastos: gastos.sort(porFecha) });
};

// Totales, balance y categorías de un mes.
exports.resumen = async (req, res) => {
    const mes = validar.mes.parse(req.query.mes);
    const where = propios(req.usuario, { mes });

    const [ventas, gastos] = await Promise.all([
        sumarPor(Venta, 'categoria', where),
        sumarPor(Gasto, 'categoria', where)
    ]);

    const sumar = (filas) => filas.reduce((suma, fila) => suma + aCentavos(fila.total), 0);
    const totalVentas = sumar(ventas);
    const totalGastos = sumar(gastos);

    res.json({
        mes,
        ventas: aTexto(totalVentas),
        gastos: aTexto(totalGastos),
        balance: aTexto(totalVentas - totalGastos),
        categorias: { ventas: ventas.sort(porTotal), gastos: gastos.sort(porTotal) }
    });
};
