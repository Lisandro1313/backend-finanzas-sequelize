const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/database').development;
const definirMovimiento = require('./movimiento');

const sequelize = config.use_env_variable
    ? new Sequelize(process.env.DATABASE_URL, config)
    : new Sequelize(config);

module.exports = {
    sequelize,
    Venta: definirMovimiento(sequelize, DataTypes, 'Venta', 'ventas'),
    Gasto: definirMovimiento(sequelize, DataTypes, 'Gasto', 'gastos')
};
