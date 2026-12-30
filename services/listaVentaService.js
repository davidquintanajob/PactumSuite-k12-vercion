const ListaVenta = require('../models/lista_venta');
const Venta = require('../models/venta');
const Producto = require('../models/producto');
const Servicio = require('../models/servicio');
const Usuario = require('../models/usuario');
const { Op } = require('sequelize');

const getYearRange = (year) => ({
  start: new Date(Date.UTC(year, 0, 1)),
  end: new Date(Date.UTC(year + 1, 0, 1)),
});

const validateYear = (year) => {
  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
    const error = new Error('El año debe ser un número entero entre 1900 y 2100.');
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }
  return parsedYear;
};

const getListaYear = (dateValue) => {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    const error = new Error('La fecha de creación de la lista debe ser válida para asignar num_factura.');
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }
  return date.getUTCFullYear();
};

const lockNumFacturaYear = async (year, transaction) => {
  const sequelize = require('../helpers/database');
  await sequelize.query(
    'SELECT pg_advisory_xact_lock(hashtext(:lockKey))',
    {
      replacements: { lockKey: `lista-ventas-num-factura-${year}` },
      transaction,
    }
  );
};

const getNextNumFacturaForYear = async (year, transaction) => {
  const { start, end } = getYearRange(year);
  const highestNumber = await ListaVenta.max('num_factura', {
    where: {
      num_factura: { [Op.ne]: null },
      createdAt: { [Op.gte]: start, [Op.lt]: end },
    },
    transaction,
  });
  return (highestNumber === null ? 0 : Number(highestNumber)) + 1;
};

const getNextNumFactura = async (year) => {
  return getNextNumFacturaForYear(validateYear(year));
};

const getAllListaVentas = async () => {
  try {
    return await ListaVenta.findAll({
      include: [{ model: Venta, as: 'ventas', include: [{ model: Producto, as: 'producto' }, { model: Servicio, as: 'servicio' }, { model: Usuario, as: 'usuario' }] }]
    });
  } catch (error) {
    console.error('Error en getAllListaVentas:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener listas');
      err.errors = [error.message || 'Error interno al obtener listas'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const getListaVentaById = async (id) => {
  try {
    return await ListaVenta.findOne({ where: { id_lista_venta: id }, include: [{ model: Venta, as: 'ventas', include: [{ model: Producto, as: 'producto' }, { model: Servicio, as: 'servicio' }, { model: Usuario, as: 'usuario' }] }] });
  } catch (error) {
    console.error('Error en getListaVentaById:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener lista');
      err.errors = [error.message || 'Error interno al obtener lista'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const createListaVenta = async (data) => {
  const sequelize = require('../helpers/database');
  const transaction = await sequelize.transaction();
  try {
    const { asignar_num_factura, ...listaValues } = data;
    const created = await ListaVenta.create(listaValues, { transaction });
    if (asignar_num_factura) {
      const year = getListaYear(created.createdAt);
      await lockNumFacturaYear(year, transaction);
      await created.update(
        { num_factura: await getNextNumFacturaForYear(year, transaction) },
        { transaction }
      );
    }
    const result = await ListaVenta.findOne({
      where: { id_lista_venta: created.id_lista_venta },
      include: [{ model: Venta, as: 'ventas', include: [{ model: Producto, as: 'producto' }, { model: Servicio, as: 'servicio' }, { model: Usuario, as: 'usuario' }] }],
      transaction,
    });
    await transaction.commit();
    return result;
  } catch (error) {
    try { await transaction.rollback(); } catch (rollbackErr) { console.error('Rollback error createListaVenta', rollbackErr); }
    console.error('Error en createListaVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al crear lista');
      err.errors = [error.message || 'Error interno al crear lista'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const createListaWithVentas = async (nota, ventasArray, asignarNumFactura = false) => {
  const sequelize = require('../helpers/database');
  const Venta = require('../models/venta');
  const Producto = require('../models/producto');
  const Servicio = require('../models/servicio');
  const Usuario = require('../models/usuario');
    const CuentaBancaria = require('../models/cuenta_bancaria');

  const t = await sequelize.transaction();
  try {
    const lista = await ListaVenta.create({ nota }, { transaction: t });
    if (asignarNumFactura) {
      const year = getListaYear(lista.createdAt);
      await lockNumFacturaYear(year, t);
      await lista.update(
        { num_factura: await getNextNumFacturaForYear(year, t) },
        { transaction: t }
      );
    }

    for (let i = 0; i < ventasArray.length; i++) {
      const v = ventasArray[i];

      // Basic normalization
      const costo_venta = v.costo_venta !== undefined ? v.costo_venta : 0;
      const precio_original_venta = v.precio_original_venta !== undefined ? v.precio_original_venta : 0;
      const precio_cobrado = v.precio_cobrado !== undefined ? v.precio_cobrado : 0;
      const cantidad = v.cantidad !== undefined ? parseFloat(v.cantidad) : 0;
      let fecha_hora;
      if (v.fecha_hora !== undefined) {
        if (typeof v.fecha_hora === 'string') {
          const tzRegex = /[zZ]|[+-]\d{2}:\d{2}$/;
          fecha_hora = tzRegex.test(v.fecha_hora) ? new Date(v.fecha_hora) : new Date(v.fecha_hora + 'Z');
        } else {
          fecha_hora = new Date(v.fecha_hora);
        }
      } else {
        fecha_hora = undefined;
      }
      const id_producto = v.id_producto !== undefined ? v.id_producto : null;
      const id_servicio = v.id_servicio !== undefined ? v.id_servicio : null;
      const id_cuentaBancaria = v.id_cuentaBancaria !== undefined ? v.id_cuentaBancaria : null;
      const id_usuario = v.id_usuario;
      const forma_pago = v.forma_pago !== undefined ? v.forma_pago : undefined;

      // Existence checks
      if (!id_usuario) {
        await t.rollback();
        const err = new Error('id_usuario obligatorio en una venta'); err.status = 400; err.errors = ['id_usuario obligatorio']; throw err;
      }
      const usuario = await Usuario.findOne({ where: { id_usuario }, transaction: t, lock: true });
      if (!usuario) { await t.rollback(); const err = new Error('Usuario no existe'); err.status = 400; err.errors = ['Usuario no existe']; throw err; }

      if ((id_producto === null || id_producto === undefined) && (id_servicio === null || id_servicio === undefined)) {
        await t.rollback(); const err = new Error('Cada venta debe incluir id_producto o id_servicio'); err.status = 400; err.errors = ['id_producto o id_servicio requerido']; throw err;
      }
      if (id_producto && id_servicio) {
        await t.rollback(); const err = new Error('Una venta no puede ser de producto y servicio al mismo tiempo'); err.status = 400; err.errors = ['Venta inválida: producto y servicio simultáneo']; throw err;
      }

      if (id_producto) {
        const product = await Producto.findOne({ where: { id_producto }, transaction: t, lock: true });
        if (!product) { await t.rollback(); const err = new Error('Producto no existe'); err.status = 400; err.errors = ['Producto no existe']; throw err; }
        // validate cantidad against stock
        if (isNaN(cantidad) || cantidad < 0) { await t.rollback(); const err = new Error('cantidad inválida'); err.status=400; err.errors=['cantidad inválida']; throw err; }
        if ((parseFloat(product.cantidadExistencia || 0) - cantidad) < 0) {
          await t.rollback();
          const msg = `No hay cantidad suficiente del producto ${product.nombre}: cantidad actual ${product.cantidadExistencia}`;
          const err = new Error(msg); err.status=400; err.errors=[msg]; throw err;
        }
      }

      if (id_servicio) {
        const service = await Servicio.findOne({ where: { id_servicio }, transaction: t, lock: true });
        if (!service) { await t.rollback(); const err = new Error('Servicio no existe'); err.status = 400; err.errors = ['Servicio no existe']; throw err; }
      }

      if (id_cuentaBancaria !== null && id_cuentaBancaria !== undefined) {
        const cuenta = await CuentaBancaria.findOne({ where: { id_cuentaBancaria }, transaction: t, lock: true });
        if (!cuenta) { await t.rollback(); const err = new Error('Cuenta bancaria no existe'); err.status = 400; err.errors = ['Cuenta bancaria no existe']; throw err; }
      }

      // Create venta
      const ventaPayload = {
        costo_venta,
        precio_original_venta,
        precio_cobrado,
        cantidad,
        fecha_hora,
        id_producto,
        id_servicio,
        id_cuentaBancaria,
        id_usuario,
        id_lista_venta: lista.id_lista_venta
      };
      // include cambioUSD_al_vender if provided in the incoming venta
      if (v.cambioUSD_al_vender !== undefined) ventaPayload.cambioUSD_al_vender = v.cambioUSD_al_vender;
      if (forma_pago !== undefined) ventaPayload.forma_pago = forma_pago;
      if (v.cantidad_pagada_transferencia_cup !== undefined) ventaPayload.cantidad_pagada_transferencia_cup = v.cantidad_pagada_transferencia_cup;

      await Venta.create(ventaPayload, { transaction: t });

      // adjust stock if product
      if (id_producto) {
        const product = await Producto.findOne({ where: { id_producto }, transaction: t, lock: true });
        const newStock = parseFloat(product.cantidadExistencia || 0) - cantidad;
        await product.update({ cantidadExistencia: newStock }, { transaction: t });
      }
    }

    const result = await ListaVenta.findOne({ where: { id_lista_venta: lista.id_lista_venta }, include: [{ model: Venta, as: 'ventas' }], transaction: t });
    await t.commit();
    return result || lista;
  } catch (error) {
    try { await t.rollback(); } catch (rollbackErr) { console.error('Rollback error createListaWithVentas', rollbackErr); }
    console.error('Error en createListaWithVentas:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al crear lista con ventas');
      err.errors = [error.message || 'Error interno al crear lista con ventas'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const filterListaVentas = async (filters = {}, page = 1, limit = 10) => {
  try {
    const listaWhere = {};
    const ventaWhere = {};
    const ventaInclude = [
      { model: Producto, as: 'producto', required: false },
      { model: Usuario, as: 'usuario', required: false }
    ];

    // Helper to parse inclusive date bounds
    const parseMinDate = (v) => {
      if (!v) return undefined;
      if (typeof v === 'string' && (v.includes('T') || v.includes(':'))) return new Date(v);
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

    // ListaVenta level filters
    if (filters.id_lista_venta) listaWhere.id_lista_venta = filters.id_lista_venta;
    if (filters.nota) listaWhere.nota = { [Op.iLike]: `%${filters.nota}%` };

    // Venta level filters
    if (filters.id_producto) ventaWhere.id_producto = filters.id_producto;
    if (filters.id_servicio) ventaWhere.id_servicio = filters.id_servicio;
    if (filters.id_usuario) ventaWhere.id_usuario = filters.id_usuario;

    const fechaMin = parseMinDate(filters.fecha_hora_min || (filters.fecha_hora && filters.fecha_hora.min));
    const fechaMax = parseMaxDate(filters.fecha_hora_max || (filters.fecha_hora && filters.fecha_hora.max));
    if (fechaMin) ventaWhere.fecha_hora = { ...ventaWhere.fecha_hora, [Op.gte]: fechaMin };
    if (fechaMax) ventaWhere.fecha_hora = { ...ventaWhere.fecha_hora, [Op.lte]: fechaMax };

    if (filters.precio_cobrado_min !== undefined) ventaWhere.precio_cobrado = { ...ventaWhere.precio_cobrado, [Op.gte]: parseFloat(filters.precio_cobrado_min) };
    if (filters.precio_cobrado_max !== undefined) ventaWhere.precio_cobrado = { ...ventaWhere.precio_cobrado, [Op.lte]: parseFloat(filters.precio_cobrado_max) };

    const productoWhere = {};
    if (filters.nombre_producto || filters.codigo_producto) {
      if (filters.nombre_producto) productoWhere.nombre = { [Op.iLike]: `%${filters.nombre_producto}%` };
      if (filters.codigo_producto) productoWhere.codigo = { [Op.iLike]: `%${filters.codigo_producto}%` };
    }

    if (Object.keys(productoWhere).length > 0) {
      ventaInclude[0].required = true;
      ventaInclude[0].where = productoWhere;
    }

    const hasVentaFilters = Object.keys(ventaWhere).length > 0 || Object.keys(productoWhere).length > 0;
    const filteredListaWhere = { ...listaWhere };

    if (hasVentaFilters) {
      const matchingListaRows = await Venta.findAll({
        attributes: ['id_lista_venta'],
        where: ventaWhere,
        include: Object.keys(productoWhere).length > 0
          ? [{ model: Producto, as: 'producto', attributes: [], required: true, where: productoWhere }]
          : [],
        group: ['id_lista_venta'],
        raw: true,
      });
      const matchingListaIds = matchingListaRows.map((row) => row.id_lista_venta);
      filteredListaWhere[Op.and] = [
        ...(filteredListaWhere[Op.and] || []),
        { id_lista_venta: { [Op.in]: matchingListaIds } },
      ];
    }

    const offset = (page - 1) * limit;
    const [total, listas] = await Promise.all([
      ListaVenta.count({ where: filteredListaWhere }),
      ListaVenta.findAll({
        where: filteredListaWhere,
        include: [{
          model: Venta,
          as: 'ventas',
          separate: true,
          ...(Object.keys(ventaWhere).length > 0 ? { where: ventaWhere } : {}),
          include: ventaInclude,
        }],
        limit,
        offset,
        order: [['createdAt', 'DESC'], ['id_lista_venta', 'DESC']],
      }),
    ]);

    const totalPages = Math.ceil(total / limit);
    return {
      listas,
      pagination: {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error en filterListaVentas:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al filtrar listas');
      err.errors = [error.message || 'Error interno al filtrar listas'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const updateListaVenta = async (id, data) => {
  const sequelize = require('../helpers/database');
  const transaction = await sequelize.transaction();
  try {
    const lv = await ListaVenta.findOne({
      where: { id_lista_venta: id },
      transaction,
      lock: true,
    });
    if (!lv) {
      await transaction.rollback();
      return null;
    }
    const { asignar_num_factura, ...listaValues } = data;
    if (asignar_num_factura && lv.num_factura == null) {
      const year = getListaYear(lv.createdAt);
      await lockNumFacturaYear(year, transaction);
      listaValues.num_factura = await getNextNumFacturaForYear(year, transaction);
    }
    await lv.update(listaValues, { transaction });
    await transaction.commit();
    return lv;
  } catch (error) {
    try { await transaction.rollback(); } catch (rollbackErr) { console.error('Rollback error updateListaVenta', rollbackErr); }
    console.error('Error en updateListaVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al actualizar lista');
      err.errors = [error.message || 'Error interno al actualizar lista'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const deleteListaVenta = async (id) => {
  const sequelize = require('../helpers/database');
  const ventaService = require('./ventaService');
  const Venta = require('../models/venta');

  const t = await sequelize.transaction();
  try {
    // find ventas for this lista
    const ventas = await Venta.findAll({ where: { id_lista_venta: id }, transaction: t, lock: true });

    // delete each venta using ventaService.deleteVenta but within this transaction
    for (let i = 0; i < ventas.length; i++) {
      const v = ventas[i];
      await ventaService.deleteVenta(v.id_venta, t);
    }

    const lv = await ListaVenta.findOne({ where: { id_lista_venta: id }, transaction: t, lock: true });
    if (!lv) { await t.rollback(); const err = new Error('Lista no encontrada'); err.status = 404; err.errors = ['Lista no encontrada']; throw err; }

    await lv.destroy({ transaction: t });
    await t.commit();
    return true;
  } catch (error) {
    try { await t.rollback(); } catch (rollbackErr) { console.error('Rollback error deleteListaVenta', rollbackErr); }
    console.error('Error en deleteListaVenta:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al eliminar lista');
      err.errors = [error.message || 'Error interno al eliminar lista'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

module.exports = {
  getAllListaVentas,
  filterListaVentas,
  getNextNumFactura,
  createListaWithVentas,
  getListaVentaById,
  createListaVenta,
  updateListaVenta,
  deleteListaVenta
};
