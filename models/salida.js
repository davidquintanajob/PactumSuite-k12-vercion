const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const Salida = sequelize.define("salida", {
  id_salida: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true,
    },
  },
  descripcion: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La descripción no puede estar vacía'
      }
    }
  },
  cantidad: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    validate: {
      min: 0.01,
      isDecimal: true,
    },
    set(value) {
      // Redondear a 2 decimales
      this.setDataValue('cantidad', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  costo_producto_usd: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      // Redondear a 5 decimales
      this.setDataValue('costo_producto_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  },
  costo_producto_cup: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      // Redondear a 5 decimales
      this.setDataValue('costo_producto_cup', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  },
  suma_resta_salida: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  timestamps: true,
});

// Hooks: si los campos de costo no vienen provistos al crear/actualizar, tomarlos del producto relacionado
Salida.beforeCreate(async (salida) => {
  try {
    const Productos = sequelize.models.Producto || sequelize.models.producto;
    if (!Productos) return;
    const prod = await Productos.findByPk(salida.id_producto);
    if (!prod) return;
    const currentUsd = salida.costo_producto_usd;
    if (currentUsd == null || currentUsd === '' || Number(currentUsd) === 0) {
      const value = prod.costo_usd != null ? prod.costo_usd : prod.precio_usd;
      salida.setDataValue('costo_producto_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
    const currentCup = salida.costo_producto_cup;
    if (currentCup == null || currentCup === '' || Number(currentCup) === 0) {
      const value = prod.costo != null ? prod.costo : 0;
      salida.setDataValue('costo_producto_cup', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  } catch (err) {
    console.error("Error al obtener el producto para la salida:", err);
    throw err;
  }
});

Salida.beforeUpdate(async (salida) => {
  try {
    const Productos = sequelize.models.Producto || sequelize.models.producto;
    if (!Productos) return;
    const prod = await Productos.findByPk(salida.id_producto);
    if (!prod) return;
    const currentUsd = salida.costo_producto_usd;
    if (currentUsd == null || currentUsd === '' || Number(currentUsd) === 0) {
      const value = prod.costo_usd != null ? prod.costo_usd : prod.precio_usd;
      salida.setDataValue('costo_producto_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
    const currentCup = salida.costo_producto_cup;
    if (currentCup == null || currentCup === '' || Number(currentCup) === 0) {
      const value = prod.costo != null ? prod.costo : 0;
      salida.setDataValue('costo_producto_cup', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  } catch (err) {
    console.error("Error al obtener el producto para la salida:", err);
    throw err;
  }
});

Salida.associate = function(models) {
  Salida.belongsTo(models.Producto, {
    foreignKey: 'id_producto',
    as: 'producto',
  });
  Salida.belongsTo(models.Usuario, {
    foreignKey: 'id_usuario',
    as: 'usuario',
  });
};

module.exports = Salida;


