const { DataTypes } = require("sequelize");
const sequelize = require("../helpers/database.js");

const Venta = sequelize.define("venta", {
  id_venta: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  costo_venta: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      this.setDataValue('costo_venta', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  precio_original_venta: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      this.setDataValue('precio_original_venta', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  precio_cobrado: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      this.setDataValue('precio_cobrado', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  cantidad: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      this.setDataValue('cantidad', Math.round(parseFloat(value || 0) * 100) / 100);
    }
  },
  cambioUSD_al_vender: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 450,
    validate: {
      isDecimal: true,
      greaterThanZero(value) {
        if (parseFloat(value) <= 0) {
          throw new Error('cambioUSD_al_vender debe ser mayor que 0');
        }
      }
    },
    set(value) {
      const v = parseFloat(value === undefined || value === null ? 450 : value) || 0;
      this.setDataValue('cambioUSD_al_vender', Math.round(v * 1e5) / 1e5);
    }
  },
  fecha_hora: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  id_producto: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  id_servicio: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_lista_venta: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_cuentaBancaria: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'id_cuentaBancaria'
  },
  cantidad_pagada_transferencia_cup: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
    validate: {
      isDecimal: true,
      min: 0
    },
    set(value) {
      const v = parseFloat(value === undefined || value === null ? 0 : value) || 0;
      this.setDataValue('cantidad_pagada_transferencia_cup', Math.round(v * 100) / 100);
    }
  },
  forma_pago: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Efectivo CUP',
    validate: {
      isIn: {
        args: [['Efectivo CUP', 'Efectivo USD', 'Transferencia CUP', 'Transferencia USD', 'Efectivo y Transferencia']],
        msg: 'forma_pago debe ser Efectivo CUP, Efectivo USD, Transferencia CUP, Transferencia USD o Efectivo y Transferencia'
      }
    }
  },
  costo_venta_usd: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0.00000,
    validate: {
      min: 0,
      isDecimal: true,
    },
    set(value) {
      // Redondear a 5 decimales
      this.setDataValue('costo_venta_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  },
  suma_resta_venta: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    defaultValue: 0,
  }
}, {
  timestamps: true,
  validate: {
    atLeastOneRelated() {
      if (!this.id_producto && !this.id_servicio) {
        throw new Error('Debe incluir id_producto o id_servicio');
      }
    }
    ,transferenciaAmountNotExceedTotal() {
      const cantidad = parseFloat(this.cantidad || 0) || 0;
      const precio = parseFloat(this.precio_cobrado || 0) || 0;
      const pagado = parseFloat(this.cantidad_pagada_transferencia_cup || 0) || 0;
      const total = cantidad * precio;
      if (pagado > total) {
        throw new Error('cantidad_pagada_transferencia_cup no puede ser mayor que (cantidad * precio_cobrado)');
      }
    }
  }
});

// Hooks: si el campo costo_venta_usd no viene provisto al crear/actualizar, tomarlo del producto relacionado
Venta.beforeCreate(async (venta) => {
  try {
    if (!venta.id_producto) return;
    const Productos = sequelize.models.Producto || sequelize.models.producto;
    if (!Productos) return;
    const prod = await Productos.findByPk(venta.id_producto);
    if (!prod) return;
    const currentUsd = venta.costo_venta_usd;
    if (currentUsd == null || currentUsd === '' || Number(currentUsd) === 0) {
      const value = prod.costo_usd != null ? prod.costo_usd : 0;
      venta.setDataValue('costo_venta_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  } catch (err) {
    console.error("Error al obtener el producto para la venta:", err);
    throw err;
  }
});

Venta.beforeUpdate(async (venta) => {
  try {
    if (!venta.id_producto) return;
    const Productos = sequelize.models.Producto || sequelize.models.producto;
    if (!Productos) return;
    const prod = await Productos.findByPk(venta.id_producto);
    if (!prod) return;
    const currentUsd = venta.costo_venta_usd;
    if (currentUsd == null || currentUsd === '' || Number(currentUsd) === 0) {
      const value = prod.costo_usd != null ? prod.costo_usd : 0;
      venta.setDataValue('costo_venta_usd', Math.round(parseFloat(value || 0) * 100000) / 100000);
    }
  } catch (err) {
    console.error("Error al obtener el producto para la venta:", err);
    throw err;
  }
});

Venta.associate = function(models) {
  Venta.belongsTo(models.Producto, {
    foreignKey: 'id_producto',
    as: 'producto'
  });
  Venta.belongsTo(models.Servicio, {
    foreignKey: 'id_servicio',
    as: 'servicio'
  });
  Venta.belongsTo(models.Usuario, {
    foreignKey: 'id_usuario',
    as: 'usuario'
  });
  Venta.belongsTo(models.ListaVenta, {
    foreignKey: 'id_lista_venta',
    as: 'listaVenta'
  });
  Venta.belongsTo(models.CuentaBancaria, {
    foreignKey: 'id_cuentaBancaria',
    as: 'cuentaBancaria'
  });
};

module.exports = Venta;
