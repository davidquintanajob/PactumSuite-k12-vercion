"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('cuenta_bancaria', {
      id_cuentaBancaria: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      cuenta: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      limite: {
        type: Sequelize.DOUBLE,
        allowNull: false,
        defaultValue: 0,
      },
      prioridad: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      }
    });

    await queryInterface.addColumn('ventas', 'id_cuentaBancaria', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'cuenta_bancaria',
        key: 'id_cuentaBancaria',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('ventas', 'id_cuentaBancaria');
    await queryInterface.dropTable('cuenta_bancaria');
  }
};
