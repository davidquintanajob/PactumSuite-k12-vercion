const { DataTypes } = require('sequelize');
const sequelize = require('../helpers/database.js');

const ListaVenta = sequelize.define('lista_venta', {
  id_lista_venta: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nota: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  num_factura: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
  }
}, {
  timestamps: true,
});

ListaVenta.associate = function(models) {
  ListaVenta.hasMany(models.Venta, {
    foreignKey: 'id_lista_venta',
    as: 'ventas'
  });
};

module.exports = ListaVenta;
