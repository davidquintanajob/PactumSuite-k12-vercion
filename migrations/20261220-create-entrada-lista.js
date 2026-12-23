"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const tableNames = tables.map((table) => (typeof table === 'string' ? table : table.tableName));
    if (!tableNames.includes('entrada_listas')) {
      await queryInterface.createTable('entrada_listas', {
        id_entrada_lista: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        id_entidad: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: {
            model: 'entidads',
            key: 'id_entidad',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        nota: {
          type: Sequelize.STRING,
          allowNull: true,
          defaultValue: null,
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
        },
      });
    }

    const entradaColumns = await queryInterface.describeTable('entradas');
    if (!entradaColumns.id_entrada_lista) {
      await queryInterface.addColumn('entradas', 'id_entrada_lista', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'entrada_listas',
          key: 'id_entrada_lista',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('entradas', 'id_entrada_lista');
    await queryInterface.dropTable('entrada_listas');
  },
};
