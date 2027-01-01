const { Op } = require('sequelize');

const aFecha = (date) => date.toISOString().slice(0, 10);

// "2026-12" -> desde 2026-12-01 hasta antes de 2027-01-01
const filtroMes = (mes) => {
    const [anio, numero] = mes.split('-').map(Number);
    // En Date los meses van de 0 a 11: "numero" ya es el mes siguiente.
    const siguiente = new Date(Date.UTC(anio, numero, 1));
    return { [Op.gte]: `${mes}-01`, [Op.lt]: aFecha(siguiente) };
};

const filtroPeriodo = (periodo) => {
    const desde = new Date();
    if (periodo === 'semana') desde.setUTCDate(desde.getUTCDate() - 7);
    if (periodo === 'mes') desde.setUTCMonth(desde.getUTCMonth() - 1);
    if (periodo === 'año') desde.setUTCFullYear(desde.getUTCFullYear() - 1);
    return { [Op.gte]: aFecha(desde) };
};

// Base de todas las consultas: solo lo propio y sin lo eliminado.
const propios = (usuario, { mes, periodo } = {}) => {
    const where = { usuario_id: usuario.id, eliminado: false };
    if (mes) where.fecha = filtroMes(mes);
    else if (periodo) where.fecha = filtroPeriodo(periodo);
    return where;
};

module.exports = { propios };
