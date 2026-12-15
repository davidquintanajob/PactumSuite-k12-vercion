const listaVentaService = require('../services/listaVentaService');
const productoService = require('../services/productoService');
const usuarioService = require('../services/usuarioService');
const servicioService = require('../services/servicioService');
const cuentaBancariaService = require('../services/cuentaBancariaService');

const getListaVentas = async (req, res) => {
  try {
    const listas = await listaVentaService.getAllListaVentas();
    return res.status(200).json(listas || []);
  } catch (error) {
    console.error('Error al obtener listas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener listas'];
    return res.status(status).json({ errors: errs });
  }
};

const getListaVentaById = async (req, res) => {
  const { id } = req.params;
  try {
    const lv = await listaVentaService.getListaVentaById(id);
    if (!lv) return res.status(404).json({ errors: ['Lista no encontrada'] });
    return res.status(200).json(lv);
  } catch (error) {
    console.error('Error al obtener la lista:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener la lista'];
    return res.status(status).json({ errors: errs });
  }
};

const createListaVenta = async (req, res) => {
  const { nota, num_factura } = req.body || {};
  if (num_factura !== undefined && typeof num_factura !== 'boolean') {
    return res.status(400).json({ errors: ['num_factura debe ser un booleano'] });
  }
  try {
    const created = await listaVentaService.createListaVenta({
      nota,
      asignar_num_factura: num_factura === true,
    });
    return res.status(201).json({ data: created });
  } catch (error) {
    console.error('Error al crear la lista:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al crear la lista'];
    return res.status(status).json({ errors: errs });
  }
};

const createListaWithVentas = async (req, res) => {
  const { nota, ventas, num_factura } = req.body || {};
  try {
    if (num_factura !== undefined && typeof num_factura !== 'boolean') {
      return res.status(400).json({ errors: ['num_factura debe ser un booleano'] });
    }
    if (!Array.isArray(ventas) || ventas.length === 0) {
      return res.status(400).json({ errors: ['Se requiere un arreglo no vacío de ventas'] });
    }

    // Pre-validate each venta using same rules as createVenta
    // Also aggregate quantities per producto to validate stock across the batch
    const productoQuantities = {}; // id_producto -> total cantidad

    for (let i = 0; i < ventas.length; i++) {
      const v = ventas[i] || {};
      const id_producto = v.id_producto !== undefined ? v.id_producto : null;
      const id_servicio = v.id_servicio !== undefined ? v.id_servicio : null;
      const id_cuentaBancaria = v.id_cuentaBancaria !== undefined ? v.id_cuentaBancaria : null;
      const id_usuario = v.id_usuario;
      const cantidad = v.cantidad !== undefined ? parseFloat(v.cantidad) : 0;

      // forma_pago validation if provided
      if (v.forma_pago !== undefined && v.forma_pago !== null && v.forma_pago !== '') {
        const allowed = ['Efectivo CUP', 'Efectivo USD', 'Transferencia CUP', 'Transferencia USD', 'Efectivo y Transferencia'];
        if (!allowed.includes(String(v.forma_pago))) return res.status(400).json({ errors: [`Venta[${i}]: forma_pago inválida`] });
      }

      if (!id_usuario) return res.status(400).json({ errors: [`Venta[${i}]: id_usuario obligatorio`] });
      const usuario = await usuarioService.getUsuarioById(id_usuario);
      if (!usuario) return res.status(400).json({ errors: [`Venta[${i}]: usuario no existe`] });

      if ((id_producto === null || id_producto === undefined) && (id_servicio === null || id_servicio === undefined)) {
        return res.status(400).json({ errors: [`Venta[${i}]: id_producto o id_servicio requerido`] });
      }
      if (id_producto && id_servicio) return res.status(400).json({ errors: [`Venta[${i}]: no puede tener producto y servicio a la vez`] });

      if (id_producto) {
        const prod = await productoService.getProductoById(id_producto);
        if (!prod) return res.status(400).json({ errors: [`Venta[${i}]: producto no existe`] });
        if (isNaN(cantidad) || cantidad < 0) return res.status(400).json({ errors: [`Venta[${i}]: cantidad inválida`] });
        productoQuantities[id_producto] = (productoQuantities[id_producto] || 0) + cantidad;
      }

      if (id_servicio) {
        const serv = await servicioService.getServicioById(id_servicio);
        if (!serv) return res.status(400).json({ errors: [`Venta[${i}]: servicio no existe`] });
      }

      if (id_cuentaBancaria !== null && id_cuentaBancaria !== undefined) {
        const exists = await cuentaBancariaService.cuentaBancariaExists(id_cuentaBancaria);
        if (!exists) return res.status(400).json({ errors: [`Venta[${i}]: cuenta bancaria no existe`] });
      }

      // Validate numeric fields if present
      if (v.costo_venta !== undefined && isNaN(parseFloat(v.costo_venta))) return res.status(400).json({ errors: [`Venta[${i}]: costo_venta inválido`] });
      if (v.precio_original_venta !== undefined && isNaN(parseFloat(v.precio_original_venta))) return res.status(400).json({ errors: [`Venta[${i}]: precio_original_venta inválido`] });
      if (v.precio_cobrado !== undefined && isNaN(parseFloat(v.precio_cobrado))) return res.status(400).json({ errors: [`Venta[${i}]: precio_cobrado inválido`] });
      if (v.cambioUSD_al_vender !== undefined && (isNaN(parseFloat(v.cambioUSD_al_vender)) || parseFloat(v.cambioUSD_al_vender) <= 0)) return res.status(400).json({ errors: [`Venta[${i}]: cambioUSD_al_vender inválido o <= 0`] });
      if (v.cantidad_pagada_transferencia_cup !== undefined && v.cantidad_pagada_transferencia_cup !== null && v.cantidad_pagada_transferencia_cup !== '') {
        const nPagado = parseFloat(v.cantidad_pagada_transferencia_cup);
        if (isNaN(nPagado) || nPagado < 0) return res.status(400).json({ errors: [`Venta[${i}]: cantidad_pagada_transferencia_cup inválida`] });
        const nPrecio = v.precio_cobrado !== undefined && v.precio_cobrado !== null && v.precio_cobrado !== '' ? parseFloat(v.precio_cobrado) : 0;
        const total = cantidad * (nPrecio || 0);
        if (nPagado > total) return res.status(400).json({ errors: [`Venta[${i}]: cantidad_pagada_transferencia_cup no puede ser mayor que (cantidad * precio_cobrado)`] });
      }
    }

    // Validate aggregated stock for productos
    for (const idProdStr of Object.keys(productoQuantities)) {
      const idProd = idProdStr;
      const totalReq = productoQuantities[idProdStr];
      const prod = await productoService.getProductoById(idProd);
      const exist = parseFloat(prod.cantidadExistencia || 0);
      if ((exist - totalReq) < 0) {
        const msg = `No hay cantidad suficiente del producto ${prod.nombre}: cantidad actual ${prod.cantidadExistencia}`;
        return res.status(400).json({ errors: [msg] });
      }
    }

    // All validations passed — delegate to service which will create lista and ventas in one transaction
    const created = await listaVentaService.createListaWithVentas(nota, ventas, num_factura === true);
    return res.status(201).json({ data: created });
  } catch (error) {
    console.error('Error al crear lista con ventas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al crear lista con ventas'];
    return res.status(status).json({ errors: errs });
  }
};

const filterListaVentas = async (req, res) => {
  try {
    const filters = req.body || {};
    const page = parseInt(req.params.page, 10) || 1;
    const limit = parseInt(req.params.limit, 10) || 10;

    if (page < 1) return res.status(400).json({ errors: ['El número de página debe ser mayor a 0'] });
    if (limit < 1 || limit > 1000) return res.status(400).json({ errors: ['El límite debe estar entre 1 y 1000'] });

    const result = await listaVentaService.filterListaVentas(filters, page, limit);
    return res.status(200).json({ data: result.listas, pagination: result.pagination });
  } catch (error) {
    console.error('Error al filtrar listas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al filtrar listas'];
    return res.status(status).json({ errors: errs });
  }
};

const updateListaVenta = async (req, res) => {
  const { id } = req.params;
  const { nota, num_factura } = req.body || {};
  if (num_factura !== undefined && typeof num_factura !== 'boolean') {
    return res.status(400).json({ errors: ['num_factura debe ser un booleano'] });
  }
  try {
    const updated = await listaVentaService.updateListaVenta(id, {
      nota,
      asignar_num_factura: num_factura === true,
    });
    if (!updated) return res.status(404).json({ errors: ['Lista no encontrada'] });
    return res.status(200).json({ data: updated });
  } catch (error) {
    console.error('Error al actualizar la lista:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al actualizar la lista'];
    return res.status(status).json({ errors: errs });
  }
};

const getNextNumFactura = async (req, res) => {
  const { year } = req.params;
  try {
    const nextNumFactura = await listaVentaService.getNextNumFactura(year);
    return res.status(200).json({
      data: {
        year: Number(year),
        nextNumFactura,
      },
    });
  } catch (error) {
    console.error('Error al obtener el siguiente número de factura de listas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors)
      ? error.errors
      : [error.message || 'Error al obtener el siguiente número de factura'];
    return res.status(status).json({ errors: errs });
  }
};

const deleteListaVenta = async (req, res) => {
  const { id } = req.params;
  try {
    const ok = await listaVentaService.deleteListaVenta(id);
    if (!ok) return res.status(404).json({ errors: ['Lista no encontrada'] });
    return res.status(200).json({ message: 'Lista eliminada' });
  } catch (error) {
    console.error('Error al eliminar la lista:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al eliminar la lista'];
    return res.status(status).json({ errors: errs });
  }
};

module.exports = {
  getListaVentas,
  getListaVentaById,
  createListaVenta,
  createListaWithVentas,
  getNextNumFactura,
  filterListaVentas,
  updateListaVenta,
  deleteListaVenta
};
