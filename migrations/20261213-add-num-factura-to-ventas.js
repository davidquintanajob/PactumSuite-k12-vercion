"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('lista_ventas', 'num_factura', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: null,
    });

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "lista_ventas_num_factura_year_unique"
      ON "lista_ventas" (
        "num_factura",
        (EXTRACT(YEAR FROM "createdAt" AT TIME ZONE 'UTC'))
      )
      WHERE "num_factura" IS NOT NULL
    `);
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "lista_ventas_num_factura_year_unique"'
    );
    await queryInterface.removeColumn('lista_ventas', 'num_factura');
  },
};
