const { DataTypes } = require('sequelize');
const sequelize = require('../helpers/database.js');

const Galeria = sequelize.define('galeria', {
  id_galeria: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  foto: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La foto de la galería no puede estar vacía',
      },
    },
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  timestamps: true,
});

Galeria.associate = function(models) {
  Galeria.belongsTo(models.Producto, {
    foreignKey: 'id_producto',
    as: 'producto',
    onDelete: 'CASCADE',
  });
};

module.exports = Galeria;
