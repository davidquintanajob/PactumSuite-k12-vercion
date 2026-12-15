const Venta = require("../models/venta");
const Producto = require("../models/producto");
const Servicio = require("../models/servicio");
const Usuario = require("../models/usuario");
const ListaVenta = require("../models/lista_venta");
const CuentaBancaria = require("../models/cuenta_bancaria");
const sequelize = require('../helpers/database');
const { Op } = require('sequelize');

const getAllVentas = async () => {
  try {
    return await Venta.findAll({ include: ['producto', 'servicio', 'usuario', 'cuentaBancaria'] });
  } catch (error) {
    console.error('Error en getAllVentas:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener ventas');
      err.errors = [error.message || 'Error interno al obtener ventas'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const getVentaById = async (id) => {
  try {
    return await Venta.findOne({ where: { id_venta: id }, include: ['producto', 'servicio', 'usuario', 'cuentaBancaria'] });
  } catch (error) {
    console.error('Error en getVentaById:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener venta');
      err.errors = [error.message || 'Error interno al obtener venta'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const filterVentas = async (filters = {}, page = 1, limit = 10) => {
  try {
    const where = {};
    const include = [
      { model: Producto, as: 'producto', required: false },
      { model: Servicio, as: 'servicio', required: false },
      { model: Usuario, as: 'usuario', required: false },
      { model: CuentaBancaria, as: 'cuentaBancaria', required: false }
    ];

    // Exact matches
    if (filters.id_producto) where.id_producto = filters.id_producto;
    if (filters.id_servicio) where.id_servicio = filters.id_servicio;
    if (filters.id_usuario) where.id_usuario = filters.id_usuario;
    if (filters.id_cuentaBancaria) where.id_cuentaBancaria = filters.id_cuentaBancaria;

    // Product name or code (use include where)
    if (filters.nombre_producto || filters.codigo_producto) {
      include[0].required = true;
      include[0].where = {};
      if (filters.nombre_producto) include[0].where.nombre = { [Op.iLike]: `%${filters.nombre_producto}%` };
      if (filters.codigo_producto) include[0].where.codigo = { [Op.iLike]: `%${filters.codigo_producto}%` };
    }

    if (filters.cuenta || filters.cuenta_bancaria) {
      const cuentaFilter = filters.cuenta || filters.cuenta_bancaria;
      include[3].required = true;
      include[3].where = {
        cuenta: { [Op.iLike]: `%${cuentaFilter}%` }
      };
    }

    // Fecha range (inclusive for date-only values)
    const parseMinDate = (v) => {
      if (!v) return undefined;
      // If includes time, trust the string as-is
      if (typeof v === 'string' && (v.includes('T') || v.includes(':'))) return new Date(v);
      // If it's YYYY-MM-DD or other date-only, construct UTC midnight to avoid timezone shifts
      const m = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(String(v));
      if (m) {
        const y = parseInt(m[1], 10);
        const mo = parseInt(m[2], 10) - 1;
        const d = parseInt(m[3], 10);
        return new Date(Date.UTC(y, mo, d, 0, 0, 0, 0));
      }
      const dObj = new Date(v);
      return new Date(Date.UTC(dObj.getFullYear(), dObj.getMonth(), dObj.getDate(), 0, 0, 0, 0));
    };
    const parseMaxDate = (v) => {
      if (!v) return undefined;
      if (typeof v === 'string' && (v.includes('T') || v.includes(':'))) return new Date(v);
      const m = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(String(v));
      if (m) {
        const y = parseInt(m[1], 10);
        const mo = parseInt(m[2], 10) - 1;
        const d = parseInt(m[3], 10);
        return new Date(Date.UTC(y, mo, d, 23, 59, 59, 999));
      }
      const dObj = new Date(v);
      return new Date(Date.UTC(dObj.getFullYear(), dObj.getMonth(), dObj.getDate(), 23, 59, 59, 999));
    };

    if (filters.fecha_hora_min || (filters.fecha_hora && filters.fecha_hora.min)) {
      const min = parseMinDate(filters.fecha_hora_min || (filters.fecha_hora && filters.fecha_hora.min));
      if (min) where.fecha_hora = { ...where.fecha_hora, [Op.gte]: min };
    }
    if (filters.fecha_hora_max || (filters.fecha_hora && filters.fecha_hora.max)) {
      const max = parseMaxDate(filters.fecha_hora_max || (filters.fecha_hora && filters.fecha_hora.max));
      if (max) where.fecha_hora = { ...where.fecha_hora, [Op.lte]: max };
    }

    // precio_cobrado range
    if (filters.precio_cobrado_min || (filters.precio_cobrado && filters.precio_cobrado.min)) {
      const min = filters.precio_cobrado_min || (filters.precio_cobrado && filters.precio_cobrado.min);
      where.precio_cobrado = { ...where.precio_cobrado, [Op.gte]: parseFloat(min) };
    }
    if (filters.precio_cobrado_max || (filters.precio_cobrado && filters.precio_cobrado.max)) {
      const max = filters.precio_cobrado_max || (filters.precio_cobrado && filters.precio_cobrado.max);
      where.precio_cobrado = { ...where.precio_cobrado, [Op.lte]: parseFloat(max) };
    }

    const offset = (page - 1) * limit;
    const result = await Venta.findAndCountAll({ where, include, limit: parseInt(limit), offset, order: [['fecha_hora', 'DESC']] });

    const totalPages = Math.ceil(result.count / limit);
    return {
      ventas: result.rows,
      pagination: {
        total: result.count,
        totalPages,
        currentPage: parseInt(page),
        limit: parseInt(limit),
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error en filterVentas:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al filtrar ventas');
      err.errors = [error.message || 'Error interno al filtrar ventas'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const usuarioExists = async (id) => {
  try {
    const u = await Usuario.findOne({ where: { id_usuario: id } });
    return !!u;
  } catch (error) {
    console.error('Error en usuarioExists:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al verificar usuario');
      err.errors = [error.message || 'Error interno al verificar usuario'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const listaVentaExists = async (id) => {
  try {
    const l = await ListaVenta.findOne({ where: { id_lista_venta: id } });
    return !!l;
  } catch (error) {
    console.error('Error en listaVentaExists:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al verificar lista');
      err.errors = [error.message || 'Error interno al verificar lista'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const productoExists = async (id) => {
  try {
    const p = await Producto.findOne({ where: { id_producto: id } });
    return !!p;
  } catch (error) {
    console.error('Error en productoExists:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al verificar producto');
      err.errors = [error.message || 'Error interno al verificar producto'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const servicioExists = async (id) => {
  try {
    const s = await Servicio.findOne({ where: { id_servicio: id } });
    return !!s;
  } catch (error) {
    console.error('Error en servicioExists:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al verificar servicio');
      err.errors = [error.message || 'Error interno al verificar servicio'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const cuentaBancariaExists = async (id) => {
  try {
    const c = await CuentaBancaria.findOne({ where: { id_cuentaBancaria: id } });
    return !!c;
  } catch (error) {
    console.error('Error en cuentaBancariaExists:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al verificar cuenta bancaria');
      err.errors = [error.message || 'Error interno al verificar cuenta bancaria'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const createVenta = async (ventaData) => {
  const t = await sequelize.transaction();
  try {
    const ventaValues = ventaData;

    // Ensure lista_venta exists
    if (!ventaValues.id_lista_venta) {
      await t.rollback();
      const err = new Error('id_lista_venta es obligatorio'); err.status = 400; err.errors = ['id_lista_venta es obligatorio'];
      throw err;
    }
    const lv = await ListaVenta.findOne({ where: { id_lista_venta: ventaValues.id_lista_venta }, transaction: t, lock: true });
    if (!lv) { await t.rollback(); const err = new Error('Lista de venta no existe'); err.status = 400; err.errors = ['Lista de venta no existe']; throw err; }
    // If it's a product sale, validate product stock
    if (ventaValues.id_producto) {
      const product = await Producto.findOne({ where: { id_producto: ventaValues.id_producto }, transaction: t, lock: true });
      if (!product) {
        await t.rollback();
        const err = new Error('Producto no existe'); err.status = 400; err.errors = ['Producto no existe'];
        throw err;
      }
      const cantidadVenta = parseFloat(ventaValues.cantidad || 0);
      const stock = parseFloat(product.cantidadExistencia || 0);
      if (isNaN(cantidadVenta) || cantidadVenta < 0) {
        await t.rollback();
        const err = new Error('cantidad inválida'); err.status = 400; err.errors = ['cantidad inválida'];
        throw err;
      }
      if ((stock - cantidadVenta) < 0) {
        await t.rollback();
        const msg = `No hay cantidad suficiente del producto ${product.nombre}: cantidad actual ${product.cantidadExistencia}`;
        const err = new Error(msg); err.status = 400; err.errors = [msg];
        throw err;
      }
    }

    const created = await Venta.create(ventaValues, { transaction: t });

    // If product sale, decrement stock
    if (ventaValues.id_producto) {
      const product = await Producto.findOne({ where: { id_producto: ventaValues.id_producto }, transaction: t, lock: true });
      const cantidadVenta = parseFloat(ventaValues.cantidad || 0);
      const newStock = (parseFloat(product.cantidadExistencia || 0) - cantidadVenta);
      await product.update({ cantidadExistencia: newStock }, { transaction: t });
    }

    // Attach listaVenta relation in returned object if needed by caller (refresh)
    const createdWithRelations = await Venta.findOne({ where: { id_venta: created.id_venta }, include: ['producto','servicio','usuario','listaVenta'], transaction: t });

    await t.commit();
    return createdWithRelations || created;
  } catch (error) {
    try { await t.rollback(); } catch (rollbackErr) {
      console.error('Error realizando rollback en createVenta:', rollbackErr);
      if (error && (!error.errors || !Array.isArray(error.errors))) {
        error.errors = [error.message || 'Error interno'];
        error.status = error.status || 500;
      }
      if (error && rollbackErr) {
        error.errors = Array.isArray(error.errors) ? error.errors : [error.errors];
        error.errors.push('Error en rollback: ' + (rollbackErr.message || String(rollbackErr)));
      }
    }
    console.error('Error en createVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al crear venta');
      err.errors = [error.message || 'Error interno al crear venta'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const updateVenta = async (id, ventaData) => {
  const t = await sequelize.transaction();
  try {
    const venta = await Venta.findOne({ where: { id_venta: id }, transaction: t, lock: true });
    if (!venta) {
      await t.rollback();
      const err = new Error('Venta no encontrada'); err.status = 404; err.errors = ['Venta no encontrada'];
      throw err;
    }

    // Disallow both product and service simultaneously at higher level, but ensure consistency here
    const oldProductoId = venta.id_producto;
    const oldServicioId = venta.id_servicio;
    const oldCantidad = parseFloat(venta.cantidad || 0);
    const newProductoId = ventaData.id_producto !== undefined ? ventaData.id_producto : oldProductoId;
    const newServicioId = ventaData.id_servicio !== undefined ? ventaData.id_servicio : oldServicioId;
    const newCantidad = ventaData.cantidad !== undefined ? parseFloat(ventaData.cantidad || 0) : oldCantidad;

    // If previously product, restore its stock first
    if (oldProductoId && (!newProductoId || newProductoId !== oldProductoId)) {
      const oldProduct = await Producto.findOne({ where: { id_producto: oldProductoId }, transaction: t, lock: true });
      if (!oldProduct) { await t.rollback(); const err = new Error('Producto anterior no existe'); err.status=400; err.errors=['Producto anterior no existe']; throw err; }
      await oldProduct.update({ cantidadExistencia: parseFloat(oldProduct.cantidadExistencia || 0) + oldCantidad }, { transaction: t });
    }

    // If new is product, check stock availability (consider current stock after any restoration above)
    if (newProductoId) {
      const product = await Producto.findOne({ where: { id_producto: newProductoId }, transaction: t, lock: true });
      if (!product) { await t.rollback(); const err = new Error('Producto no existe'); err.status=400; err.errors=['Producto no existe']; throw err; }
      const stock = parseFloat(product.cantidadExistencia || 0);
      // If same product as before, account for oldCantidad already restored or not? If same product, we didn't restore above.
      let availableStock = stock;
      if (oldProductoId && oldProductoId === newProductoId) {
        // product unchanged; availableStock is stock (includes original state minus old quantity)
        // Need to compute delta: newCantidad - oldCantidad
        const delta = newCantidad - oldCantidad;
        if (delta > 0 && (availableStock - delta) < 0) {
          await t.rollback();
          const msg = `No hay cantidad suficiente del producto ${product.nombre}: cantidad actual ${product.cantidadExistencia}`;
          const err = new Error(msg); err.status=400; err.errors=[msg]; throw err;
        }
        // apply update: subtract delta
        const updatedStock = parseFloat(product.cantidadExistencia || 0) - (newCantidad - oldCantidad);
        await product.update({ cantidadExistencia: updatedStock }, { transaction: t });
      } else {
        // different product (or was service before). Need to ensure product has enough stock for newCantidad
        if ((availableStock - newCantidad) < 0) {
          await t.rollback();
          const msg = `No hay cantidad suficiente del producto ${product.nombre}: cantidad actual ${product.cantidadExistencia}`;
          const err = new Error(msg); err.status=400; err.errors=[msg]; throw err;
        }
        await product.update({ cantidadExistencia: availableStock - newCantidad }, { transaction: t });
      }
    }

    // If new is service and previously was product (already restored above), nothing else to do

    // Update venta record
    const updateData = {};
    if (ventaData.costo_venta !== undefined) updateData.costo_venta = ventaData.costo_venta;
    if (ventaData.precio_original_venta !== undefined) updateData.precio_original_venta = ventaData.precio_original_venta;
    if (ventaData.precio_cobrado !== undefined) updateData.precio_cobrado = ventaData.precio_cobrado;
    if (ventaData.cantidad !== undefined) updateData.cantidad = ventaData.cantidad;
    if (ventaData.fecha_hora !== undefined) updateData.fecha_hora = ventaData.fecha_hora;
    updateData.id_producto = newProductoId || null;
    updateData.id_servicio = newServicioId || null;
    if (ventaData.id_usuario !== undefined) updateData.id_usuario = ventaData.id_usuario;
    if (ventaData.cantidad_pagada_transferencia_cup !== undefined) updateData.cantidad_pagada_transferencia_cup = ventaData.cantidad_pagada_transferencia_cup;

    await venta.update(updateData, { transaction: t });

    // fetch refreshed with relations
    const refreshed = await Venta.findOne({ where: { id_venta: id }, include: ['producto','servicio','usuario','listaVenta'], transaction: t });

    await t.commit();
    return refreshed || venta;
  } catch (error) {
    try { await t.rollback(); } catch (rollbackErr) {
      console.error('Error realizando rollback en updateVenta:', rollbackErr);
      if (error && (!error.errors || !Array.isArray(error.errors))) {
        error.errors = [error.message || 'Error interno'];
        error.status = error.status || 500;
      }
      if (error && rollbackErr) {
        error.errors = Array.isArray(error.errors) ? error.errors : [error.errors];
        error.errors.push('Error en rollback: ' + (rollbackErr.message || String(rollbackErr)));
      }
    }
    console.error('Error en updateVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al actualizar venta');
      err.errors = [error.message || 'Error interno al actualizar venta'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const deleteVenta = async (id, externalTransaction) => {
  const isExternal = !!externalTransaction;
  const t = externalTransaction || await sequelize.transaction();
  try {
    const venta = await Venta.findOne({ where: { id_venta: id }, transaction: t, lock: true });
    if (!venta) {
      if (!isExternal) await t.rollback();
      const err = new Error('Venta no encontrada'); err.status=404; err.errors=['Venta no encontrada']; throw err;
    }

    if (venta.id_producto) {
      const product = await Producto.findOne({ where: { id_producto: venta.id_producto }, transaction: t, lock: true });
      if (!product) {
        if (!isExternal) await t.rollback();
        const err = new Error('Producto asociado no existe'); err.status=400; err.errors=['Producto asociado no existe']; throw err;
      }
      const restored = parseFloat(product.cantidadExistencia || 0) + parseFloat(venta.cantidad || 0);
      await product.update({ cantidadExistencia: restored }, { transaction: t });
    }

    await venta.destroy({ transaction: t });
    if (!isExternal) await t.commit();
    return true;
  } catch (error) {
    try { if (!isExternal) await t.rollback(); } catch (rollbackErr) {
      console.error('Error realizando rollback en deleteVenta:', rollbackErr);
      if (error && (!error.errors || !Array.isArray(error.errors))) {
        error.errors = [error.message || 'Error interno'];
        error.status = error.status || 500;
      }
      if (error && rollbackErr) {
        error.errors = Array.isArray(error.errors) ? error.errors : [error.errors];
        error.errors.push('Error en rollback: ' + (rollbackErr.message || String(rollbackErr)));
      }
    }
    console.error('Error en deleteVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al eliminar venta');
      err.errors = [error.message || 'Error interno al eliminar venta'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

module.exports = {
  getAllVentas,
  deleteVenta,
  updateVenta,
  getVentaById,
  createVenta,
  filterVentas,
  usuarioExists,
  productoExists,
  listaVentaExists,
  servicioExists,
  cuentaBancariaExists
};
