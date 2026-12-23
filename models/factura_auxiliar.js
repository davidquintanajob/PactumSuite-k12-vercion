const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const FacturaAuxiliar = sequelize.define("factura_auxiliar", {
  id_factura_auxiliar: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  id_entidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  nota: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: "facturas_auxiliares",
  timestamps: true,
});

FacturaAuxiliar.associate = function(models) {
  FacturaAuxiliar.belongsTo(models.Entidad, {
    foreignKey: "id_entidad",
    as: "entidad",
  });
};

module.exports = FacturaAuxiliar;
