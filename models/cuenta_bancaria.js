const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const CuentaBancaria = sequelize.define("cuenta_bancaria", {
  id_cuentaBancaria: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  cuenta: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La cuenta bancaria no puede estar vacía'
      }
    }
  },
  limite: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0,
    validate: {
      isDecimal: true,
      min: 0,
    },
    set(value) {
      this.setDataValue('limite', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  prioridad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    validate: {
      min: 1,
      max: 100,
      isInt: true,
    }
  },
  apodo: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El apodo no puede estar vacío'
      }
    }
  }
}, {
  timestamps: true,
  freezeTableName: true,
  tableName: 'cuenta_bancaria'
});

CuentaBancaria.associate = function(models) {
  CuentaBancaria.hasMany(models.Venta, {
    foreignKey: 'id_cuentaBancaria',
    as: 'ventas'
  });
};

module.exports = CuentaBancaria;
