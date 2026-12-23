"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("facturas_auxiliares", {
      id_factura_auxiliar: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      id_entidad: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "entidads",
          key: "id_entidad",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      nota: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      url: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("facturas_auxiliares");
  },
};
