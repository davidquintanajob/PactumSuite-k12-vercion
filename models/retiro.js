const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const Retiro = sequelize.define("retiro", {
  id_retiro: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  cantidad_retirada_cup: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: {
        args: [0],
        msg: 'La cantidad retirada en CUP no puede ser negativa'
      },
      isDecimal: true,
    },
    set(value) {
      // Redondear a 5 decimales
      this.setDataValue('cantidad_retirada_cup', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  },
  cantidad_retirada_usd: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: {
        args: [0],
        msg: 'La cantidad retirada en USD no puede ser negativa'
      },
      isDecimal: true,
    },
    set(value) {
      // Redondear a 5 decimales
      this.setDataValue('cantidad_retirada_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  },
  cambio_moneda: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    validate: {
      min: {
        args: [0.01],
        msg: 'El cambio de moneda debe ser mayor a 0'
      },
      isDecimal: true,
    },
  },
  motivo: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El motivo no puede estar vacío'
      }
    }
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id_usuario'
    }
  },
}, {
  timestamps: true,
});

Retiro.associate = function(models) {
  Retiro.belongsTo(models.Usuario, {
    foreignKey: 'id_usuario',
    as: 'usuario'
  });
};

module.exports = Retiro;
