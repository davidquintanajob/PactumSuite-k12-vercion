const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const EntradaLista = sequelize.define("entrada_lista", {
  id_entrada_lista: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  id_entidad: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
  },
  nota: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
}, {
  tableName: "entrada_listas",
  timestamps: true,
});

EntradaLista.associate = function(models) {
  EntradaLista.belongsTo(models.Entidad, {
    foreignKey: 'id_entidad',
    as: 'entidad',
  });
  EntradaLista.hasMany(models.Entrada, {
    foreignKey: 'id_entrada_lista',
    as: 'entradas',
  });
};

module.exports = EntradaLista;
