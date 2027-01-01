// Ventas y gastos tienen las mismas columnas: una sola definición para las dos tablas.
module.exports = (sequelize, DataTypes, nombre, tabla) =>
    sequelize.define(nombre, {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // Solo el día, sin hora: así no cambia de fecha según la zona horaria.
        fecha: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        categoria: {
            type: DataTypes.STRING,
            allowNull: false
        },
        // DECIMAL es exacto. Sequelize lo devuelve como texto ("1500.50")
        // para no pasarlo por un número de punto flotante.
        monto: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        descripcion: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        eliminado: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        // En la base admite null por registros viejos, pero los nuevos siempre tienen dueño.
        usuario_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: tabla,
        timestamps: true
    });
