"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('productos', 'resto_venta', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.addColumn('productos', 'resto_salida', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.addColumn('productos', 'resto_entrada', {
      type: Sequelize.DOUBLE,
      allowNull: false,
      defaultValue: 0,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('productos', 'resto_entrada');
    await queryInterface.removeColumn('productos', 'resto_salida');
    await queryInterface.removeColumn('productos', 'resto_venta');
  },
};
