const ventaService = require('../services/ventaService');

const getVentas = async (req, res) => {
  try {
    const ventas = await ventaService.getAllVentas();
    return res.status(200).json(ventas || []);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener ventas'];
    return res.status(status).json({ errors: errs });
  }
};

const getVentaById = async (req, res) => {
  const { id } = req.params;
  try {
    const venta = await ventaService.getVentaById(id);
    if (!venta) return res.status(404).json({ errors: ["Venta no encontrada"] });
    return res.status(200).json(venta);
  } catch (error) {
    console.error('Error al obtener la venta:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener la venta'];
    return res.status(status).json({ errors: errs });
  }
};

const createVenta = async (req, res) => {
  const { costo_venta, precio_original_venta, precio_cobrado, cantidad, fecha_hora, id_producto, id_servicio, id_usuario, id_lista_venta, id_cuentaBancaria, forma_pago, cambioUSD_al_vender, cantidad_pagada_transferencia_cup } = req.body || {};
  const errors = [];

  // id_usuario obligatorio
  if (id_usuario === undefined || id_usuario === null || id_usuario === '') {
    errors.push('El usuario es obligatorio');
  } else {
    const idUsuarioNum = parseInt(id_usuario, 10);
    if (Number.isNaN(idUsuarioNum) || idUsuarioNum <= 0) errors.push('id_usuario debe ser un entero positivo');
  }

  // id_lista_venta obligatorio
  if (id_lista_venta === undefined || id_lista_venta === null || id_lista_venta === '') {
    errors.push('id_lista_venta es obligatorio');
  } else {
    const idListaNum = parseInt(id_lista_venta, 10);
    if (Number.isNaN(idListaNum) || idListaNum <= 0) errors.push('id_lista_venta debe ser un entero positivo');
  }

  // id_cuentaBancaria opcional
  if (id_cuentaBancaria !== undefined && id_cuentaBancaria !== null && id_cuentaBancaria !== '') {
    const cuentaBancariaNum = parseInt(id_cuentaBancaria, 10);
    if (Number.isNaN(cuentaBancariaNum) || cuentaBancariaNum <= 0) {
      errors.push('id_cuentaBancaria debe ser un entero positivo');
    }
  }

  // Al menos id_producto o id_servicio
  if ((id_producto === undefined || id_producto === null || id_producto === '') && (id_servicio === undefined || id_servicio === null || id_servicio === '')) {
    errors.push('Debe incluir almenos un producto o un servicio');
  }
  // No permitir ambos simultáneamente
  if (id_producto !== undefined && id_producto !== null && id_producto !== '' && id_servicio !== undefined && id_servicio !== null && id_servicio !== '') {
    errors.push('La venta no puede ser de un producto y de un servicio al mismo tiempo');
  }

  // Validaciones numéricas básicas
  const fieldsToCheck = [
    ['costo_venta', costo_venta],
    ['precio_original_venta', precio_original_venta],
    ['precio_cobrado', precio_cobrado],
    ['cantidad', cantidad],
    ['cambioUSD_al_vender', cambioUSD_al_vender]
    ,['cantidad_pagada_transferencia_cup', cantidad_pagada_transferencia_cup]
  ];
  for (const [name, val] of fieldsToCheck) {
    if (val !== undefined && val !== null && val !== '') {
      const n = parseFloat(val);
      if (Number.isNaN(n) || n < 0) errors.push(`${name} debe ser un número >= 0`);
    }
  }

  // cantidad debe ser distinta de 0 cuando se provee
  if (cantidad !== undefined && cantidad !== null && cantidad !== '') {
    const nCant = parseFloat(cantidad);
    if (!Number.isNaN(nCant) && nCant === 0) errors.push('cantidad debe ser diferente de 0');
  }

  // cambioUSD_al_vender si se provee debe ser > 0
  if (cambioUSD_al_vender !== undefined && cambioUSD_al_vender !== null && cambioUSD_al_vender !== '') {
    const nCambio = parseFloat(cambioUSD_al_vender);
    if (Number.isNaN(nCambio) || nCambio <= 0) errors.push('cambioUSD_al_vender inválido o <= 0');
  }

  // cantidad_pagada_transferencia_cup must be numeric >=0 and <= (cantidad * precio_cobrado)
  if (cantidad_pagada_transferencia_cup !== undefined && cantidad_pagada_transferencia_cup !== null && cantidad_pagada_transferencia_cup !== '') {
    const nPagado = parseFloat(cantidad_pagada_transferencia_cup);
    if (Number.isNaN(nPagado) || nPagado < 0) {
      errors.push('cantidad_pagada_transferencia_cup inválida');
    } else {
      const nCantidad = parseFloat(cantidad !== undefined && cantidad !== null && cantidad !== '' ? cantidad : 0) || 0;
      const nPrecio = parseFloat(precio_cobrado !== undefined && precio_cobrado !== null && precio_cobrado !== '' ? precio_cobrado : 0) || 0;
      const total = nCantidad * nPrecio;
      if (nPagado > total) errors.push('cantidad_pagada_transferencia_cup no puede ser mayor que (cantidad * precio_cobrado)');
    }
  }

  // forma_pago valida si se provee
  if (forma_pago !== undefined && forma_pago !== null && forma_pago !== '') {
    const allowed = ['Efectivo CUP', 'Efectivo USD', 'Transferencia CUP', 'Transferencia USD', 'Efectivo y Transferencia'];
    if (!allowed.includes(String(forma_pago))) {
      errors.push('forma_pago inválida: debe ser Efectivo CUP, Efectivo USD, Transferencia CUP, Transferencia USD o Efectivo y Transferencia');
    }
  }

  if (errors.length > 0) return res.status(400).json({ errors });

  try {
    // Existence checks
    const idUsuarioNum = parseInt(id_usuario, 10);
    const usuarioOk = await ventaService.usuarioExists(idUsuarioNum);
    if (!usuarioOk) return res.status(400).json({ errors: ["El usuario especificado no existe"] });

    if (id_producto !== undefined && id_producto !== null && id_producto !== '') {
      const pid = parseInt(id_producto, 10);
      if (Number.isNaN(pid) || pid <= 0) return res.status(400).json({ errors: ["id_producto debe ser un entero positivo"] });
      const pOk = await ventaService.productoExists(pid);
      if (!pOk) return res.status(400).json({ errors: ["El producto especificado no existe"] });
    }

    if (id_servicio !== undefined && id_servicio !== null && id_servicio !== '') {
      const sid = parseInt(id_servicio, 10);
      if (Number.isNaN(sid) || sid <= 0) return res.status(400).json({ errors: ["id_servicio debe ser un entero positivo"] });
      const sOk = await ventaService.servicioExists(sid);
      if (!sOk) return res.status(400).json({ errors: ["El servicio especificado no existe"] });
    }

    if (id_cuentaBancaria !== undefined && id_cuentaBancaria !== null && id_cuentaBancaria !== '') {
      const idCuentaNum = parseInt(id_cuentaBancaria, 10);
      if (Number.isNaN(idCuentaNum) || idCuentaNum <= 0) return res.status(400).json({ errors: ["id_cuentaBancaria debe ser un entero positivo"] });
      const cuentaOk = await ventaService.cuentaBancariaExists(idCuentaNum);
      if (!cuentaOk) return res.status(400).json({ errors: ["La cuenta bancaria especificada no existe"] });
    }

    // verificar existencia de lista
    const idListaNum = parseInt(id_lista_venta, 10);
    const listaOk = await ventaService.listaVentaExists(idListaNum);
    if (!listaOk) return res.status(400).json({ errors: ["La lista_venta especificada no existe"] });

    const payload = {
      costo_venta: costo_venta !== undefined ? costo_venta : undefined,
      precio_original_venta: precio_original_venta !== undefined ? precio_original_venta : undefined,
      precio_cobrado: precio_cobrado !== undefined ? precio_cobrado : undefined,
      cantidad: cantidad !== undefined ? cantidad : undefined,
      fecha_hora: fecha_hora !== undefined ? new Date(fecha_hora) : undefined,
      id_producto: id_producto !== undefined ? id_producto : null,
      id_servicio: id_servicio !== undefined ? id_servicio : null,
      id_usuario: idUsuarioNum,
      id_lista_venta: idListaNum,
      id_cuentaBancaria: id_cuentaBancaria !== undefined ? id_cuentaBancaria : null,
    };

    if (cantidad_pagada_transferencia_cup !== undefined) payload.cantidad_pagada_transferencia_cup = cantidad_pagada_transferencia_cup;

    if (cambioUSD_al_vender !== undefined) payload.cambioUSD_al_vender = cambioUSD_al_vender;
    if (forma_pago !== undefined) payload.forma_pago = forma_pago;

    const created = await ventaService.createVenta(payload);
    return res.status(201).json({ data: created });
  } catch (error) {
    console.error('Error al crear la venta:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al crear la venta'];
    return res.status(status).json({ errors: errs });
  }
};

const updateVenta = async (req, res) => {
  const { id } = req.params;
  const { costo_venta, precio_original_venta, precio_cobrado, cantidad, fecha_hora, id_producto, id_servicio, id_usuario, id_lista_venta, id_cuentaBancaria, forma_pago, cambioUSD_al_vender, cantidad_pagada_transferencia_cup } = req.body || {};
  const errors = [];

  // No permitir ambos simultáneamente
  if (id_producto !== undefined && id_producto !== null && id_producto !== '' && id_servicio !== undefined && id_servicio !== null && id_servicio !== '') {
    errors.push('La venta no puede ser de un producto y de un servicio al mismo tiempo');
  }

  // Validaciones numéricas básicas
  const fieldsToCheck = [
    ['costo_venta', costo_venta],
    ['precio_original_venta', precio_original_venta],
    ['precio_cobrado', precio_cobrado],
    ['cantidad', cantidad],
    ['cambioUSD_al_vender', cambioUSD_al_vender],
    ['cantidad_pagada_transferencia_cup', cantidad_pagada_transferencia_cup]
  ];
  for (const [name, val] of fieldsToCheck) {
    if (val !== undefined && val !== null && val !== '') {
      const n = parseFloat(val);
      if (Number.isNaN(n) || n < 0) errors.push(`${name} debe ser un número >= 0`);
    }
  }

  // Si se provee cantidad en update, no puede ser 0
  if (cantidad !== undefined) {
    const nCant = parseFloat(cantidad);
    if (!Number.isNaN(nCant) && nCant === 0) errors.push('cantidad debe ser diferente de 0');
  }

  // forma_pago valida si se provee
  if (forma_pago !== undefined && forma_pago !== null && forma_pago !== '') {
    const allowed = ['Efectivo CUP', 'Efectivo USD', 'Transferencia CUP', 'Transferencia USD', 'Efectivo y Transferencia'];
    if (!allowed.includes(String(forma_pago))) {
      errors.push('forma_pago inválida: debe ser Efectivo CUP, Efectivo USD, Transferencia CUP, Transferencia USD o Efectivo y Transferencia');
    }
  }

  // cambioUSD_al_vender si se provee debe ser > 0
  if (cambioUSD_al_vender !== undefined && cambioUSD_al_vender !== null && cambioUSD_al_vender !== '') {
    const nCambio = parseFloat(cambioUSD_al_vender);
    if (Number.isNaN(nCambio) || nCambio <= 0) errors.push('cambioUSD_al_vender inválido o <= 0');
  }

  // If cantidad_pagada_transferencia_cup provided, validate against resulting cantidad * precio_cobrado
  if (cantidad_pagada_transferencia_cup !== undefined && cantidad_pagada_transferencia_cup !== null && cantidad_pagada_transferencia_cup !== '') {
    const nPagado = parseFloat(cantidad_pagada_transferencia_cup);
    if (Number.isNaN(nPagado) || nPagado < 0) {
      errors.push('cantidad_pagada_transferencia_cup inválida');
    } else {
      // fetch existing venta to determine current values when not provided in update
      const existing = await ventaService.getVentaById(id);
      if (!existing) return res.status(404).json({ errors: ['Venta no encontrada'] });
      const nCantidad = cantidad !== undefined && cantidad !== null && cantidad !== '' ? parseFloat(cantidad) : parseFloat(existing.cantidad || 0);
      const nPrecio = precio_cobrado !== undefined && precio_cobrado !== null && precio_cobrado !== '' ? parseFloat(precio_cobrado) : parseFloat(existing.precio_cobrado || 0);
      const total = (nCantidad || 0) * (nPrecio || 0);
      if (nPagado > total) errors.push('cantidad_pagada_transferencia_cup no puede ser mayor que (cantidad * precio_cobrado)');
    }
  }

  if (errors.length > 0) return res.status(400).json({ errors });

  try {
    // Existence checks if provided
    if (id_usuario !== undefined && id_usuario !== null && id_usuario !== '') {
      const idUsuarioNum = parseInt(id_usuario, 10);
      if (Number.isNaN(idUsuarioNum) || idUsuarioNum <= 0) return res.status(400).json({ errors: ["id_usuario debe ser un entero positivo"] });
      const usuarioOk = await ventaService.usuarioExists(idUsuarioNum);
      if (!usuarioOk) return res.status(400).json({ errors: ["El usuario especificado no existe"] });
    }

    if (id_cuentaBancaria !== undefined && id_cuentaBancaria !== null && id_cuentaBancaria !== '') {
      const idCuentaNum = parseInt(id_cuentaBancaria, 10);
      if (Number.isNaN(idCuentaNum) || idCuentaNum <= 0) return res.status(400).json({ errors: ["id_cuentaBancaria debe ser un entero positivo"] });
      const cuentaOk = await ventaService.cuentaBancariaExists(idCuentaNum);
      if (!cuentaOk) return res.status(400).json({ errors: ["La cuenta bancaria especificada no existe"] });
    }

    if (id_lista_venta !== undefined) {
      const idListaNum = parseInt(id_lista_venta, 10);
      if (Number.isNaN(idListaNum) || idListaNum <= 0) return res.status(400).json({ errors: ["id_lista_venta debe ser un entero positivo"] });
      const listaOk = await ventaService.listaVentaExists(idListaNum);
      if (!listaOk) return res.status(400).json({ errors: ["La lista_venta especificada no existe"] });
    }

    if (id_producto !== undefined && id_producto !== null && id_producto !== '') {
      const pid = parseInt(id_producto, 10);
      if (Number.isNaN(pid) || pid <= 0) return res.status(400).json({ errors: ["id_producto debe ser un entero positivo"] });
      const pOk = await ventaService.productoExists(pid);
      if (!pOk) return res.status(400).json({ errors: ["El producto especificado no existe"] });
    }

    if (id_servicio !== undefined && id_servicio !== null && id_servicio !== '') {
      const sid = parseInt(id_servicio, 10);
      if (Number.isNaN(sid) || sid <= 0) return res.status(400).json({ errors: ["id_servicio debe ser un entero positivo"] });
      const sOk = await ventaService.servicioExists(sid);
      if (!sOk) return res.status(400).json({ errors: ["El servicio especificado no existe"] });
    }

    const payload = {};
    if (costo_venta !== undefined) payload.costo_venta = costo_venta;
    if (precio_original_venta !== undefined) payload.precio_original_venta = precio_original_venta;
    if (precio_cobrado !== undefined) payload.precio_cobrado = precio_cobrado;
    if (cantidad !== undefined) payload.cantidad = cantidad;
    if (fecha_hora !== undefined) payload.fecha_hora = new Date(fecha_hora);
    if (id_producto !== undefined) payload.id_producto = id_producto;
    if (id_servicio !== undefined) payload.id_servicio = id_servicio;
    if (id_usuario !== undefined) payload.id_usuario = id_usuario;
    if (id_lista_venta !== undefined) payload.id_lista_venta = id_lista_venta;
    if (id_cuentaBancaria !== undefined) payload.id_cuentaBancaria = id_cuentaBancaria;
    if (forma_pago !== undefined) payload.forma_pago = forma_pago;
    if (cambioUSD_al_vender !== undefined) payload.cambioUSD_al_vender = cambioUSD_al_vender;
    const updated = await ventaService.updateVenta(id, payload);
    return res.status(200).json({ data: updated });
  } catch (error) {
    console.error('Error al actualizar la venta:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al actualizar la venta'];
    return res.status(status).json({ errors: errs });
  }
};

const deleteVenta = async (req, res) => {
  const { id } = req.params;
  try {
    const ok = await ventaService.deleteVenta(id);
    if (!ok) return res.status(500).json({ errors: ["Error al eliminar la venta"] });
    return res.status(200).json({ message: 'Venta eliminada' });
  } catch (error) {
    console.error('Error al eliminar la venta:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al eliminar la venta'];
    return res.status(status).json({ errors: errs });
  }
};

const filterVentas = async (req, res) => {
  try {
    const filters = req.body || {};
    const page = parseInt(req.params.page, 10) || 1;
    const limit = parseInt(req.params.limit, 10) || 10;

    if (page < 1) return res.status(400).json({ errors: ["El número de página debe ser mayor a 0"] });
    if (limit < 1 || limit > 1000000000) return res.status(400).json({ errors: ["El límite debe estar entre 1 y 1000000000"] });

    const result = await ventaService.filterVentas(filters, page, limit);
    return res.status(200).json({ data: result.ventas, pagination: result.pagination });
  } catch (error) {
    console.error('Error al filtrar ventas:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al filtrar ventas'];
    return res.status(status).json({ errors: errs });
  }
};

module.exports = {
  getVentas,
  getVentaById,
  createVenta,
  updateVenta,
  deleteVenta
  ,filterVentas,
};
