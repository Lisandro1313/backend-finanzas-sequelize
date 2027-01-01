'use strict';

const TABLAS = ['ventas', 'gastos'];

module.exports = {
    async up(queryInterface) {
        // En una transacción: o cambian las dos tablas o ninguna.
        await queryInterface.sequelize.transaction(async (transaction) => {
            for (const tabla of TABLAS) {
                // La web mandaba "2026-01-06" y se guardaba como medianoche UTC:
                // leída en UTC, la fecha es la que se cargó.
                await queryInterface.sequelize.query(
                    `ALTER TABLE ${tabla}
                     ALTER COLUMN fecha DROP DEFAULT,
                     ALTER COLUMN fecha TYPE DATE USING (fecha AT TIME ZONE 'UTC')::date`,
                    { transaction }
                );
                // Todas las consultas filtran por dueño y fecha.
                await queryInterface.addIndex(tabla, ['usuario_id', 'fecha'], { transaction });
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.sequelize.transaction(async (transaction) => {
            for (const tabla of TABLAS) {
                await queryInterface.removeIndex(tabla, ['usuario_id', 'fecha'], { transaction });
                await queryInterface.sequelize.query(
                    `ALTER TABLE ${tabla}
                     ALTER COLUMN fecha TYPE TIMESTAMPTZ USING (fecha::timestamp AT TIME ZONE 'UTC')`,
                    { transaction }
                );
            }
        });
    }
};
