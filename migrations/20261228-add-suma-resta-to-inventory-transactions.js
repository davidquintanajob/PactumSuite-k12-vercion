"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('ventas', 'suma_resta_venta', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.addColumn('entradas', 'suma_resta_entrada', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.addColumn('salidas', 'suma_resta_salida', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('salidas', 'suma_resta_salida');
    await queryInterface.removeColumn('entradas', 'suma_resta_entrada');
    await queryInterface.removeColumn('ventas', 'suma_resta_venta');
  },
};
