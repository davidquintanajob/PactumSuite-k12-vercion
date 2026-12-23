const { Op } = require('sequelize');
const sequelize = require('../helpers/database');
const EntradaLista = require('../models/entrada_lista');
const Entrada = require('../models/entrada');
const Entidad = require('../models/entidad');
const Producto = require('../models/producto');
const Contrato = require('../models/contrato');
const Factura = require('../models/factura');

const entradaIncludes = [
  { model: Producto, as: 'producto' },
  { model: Contrato, as: 'contrato' },
  { model: Factura, as: 'factura' },
];

const listaIncludes = [
  { model: Entidad, as: 'entidad' },
  { model: Entrada, as: 'entradas', include: entradaIncludes },
];

const makeError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  error.errors = [message];
  return error;
};

const round2 = (value) => Math.round(value * 100) / 100;

const validateEntrada = (data, index) => {
  const prefix = `Entrada[${index}]: `;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw makeError(`${prefix}se requiere un objeto válido`);
  }
  if (data.id_producto === undefined || data.id_producto === null || data.id_producto === '') {
    throw makeError(`${prefix}id_producto es obligatorio`);
  }
  if (!Number.isInteger(Number(data.id_producto)) || Number(data.id_producto) <= 0) {
    throw makeError(`${prefix}id_producto debe ser un entero positivo`);
  }

  const quantity = Number(data.cantidadEntrada);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw makeError(`${prefix}cantidadEntrada debe ser un número mayor a 0`);
  }
  const roundedQuantity = round2(quantity);
  if (roundedQuantity < 0.01) {
    throw makeError(`${prefix}cantidadEntrada debe ser al menos 0.01`);
  }

  const cost = data.costo === undefined || data.costo === null ? 0 : Number(data.costo);
  if (!Number.isFinite(cost) || cost < 0) {
    throw makeError(`${prefix}costo debe ser un número mayor o igual a 0`);
  }
  const costUsd = data.costo_usd === undefined || data.costo_usd === null ? 0 : Number(data.costo_usd);
  if (!Number.isFinite(costUsd) || costUsd < 0) {
    throw makeError(`${prefix}costo_usd debe ser un número mayor o igual a 0`);
  }

  const hasFactura = data.id_factura !== undefined && data.id_factura !== null;
  const hasContrato = data.id_contrato !== undefined && data.id_contrato !== null;
  if (hasFactura !== hasContrato) {
    throw makeError(`${prefix}id_factura e id_contrato deben enviarse juntos`);
  }
  if (hasFactura && (
    !Number.isInteger(Number(data.id_factura))
    || Number(data.id_factura) <= 0
    || !Number.isInteger(Number(data.id_contrato))
    || Number(data.id_contrato) <= 0
  )) {
    throw makeError(`${prefix}id_factura e id_contrato deben ser enteros positivos`);
  }
  if (!hasFactura && (!data.nota || String(data.nota).trim() === '')) {
    throw makeError(`${prefix}nota es obligatoria cuando no hay factura ni contrato`);
  }

  if (!data.fecha || Number.isNaN(Date.parse(data.fecha))) {
    throw makeError(`${prefix}fecha debe ser válida`);
  }

  return {
    id_producto: data.id_producto,
    id_factura: hasFactura ? data.id_factura : null,
    id_contrato: hasContrato ? data.id_contrato : null,
    cantidadEntrada: roundedQuantity,
    costo: round2(cost),
    costo_usd: round2(costUsd),
    nota: data.nota || null,
    fecha: data.fecha,
  };
};

const validateEntidad = async (idEntidad, transaction) => {
  if (idEntidad === undefined || idEntidad === null) return;
  const entidad = await Entidad.findByPk(idEntidad, { transaction, lock: transaction.LOCK.UPDATE });
  if (!entidad) throw makeError('Entidad no encontrada', 404);
};

const validateEntradaReferences = async (entradas, transaction) => {
  const facturaIds = [...new Set(entradas
    .filter((entrada) => entrada.id_factura !== null)
    .map((entrada) => Number(entrada.id_factura)))];
  const contratoIds = [...new Set(entradas
    .filter((entrada) => entrada.id_contrato !== null)
    .map((entrada) => Number(entrada.id_contrato)))];

  const [facturas, contratos] = await Promise.all([
    facturaIds.length
      ? Factura.findAll({ where: { id_factura: { [Op.in]: facturaIds } }, transaction })
      : [],
    contratoIds.length
      ? Contrato.findAll({ where: { id_contrato: { [Op.in]: contratoIds } }, transaction })
      : [],
  ]);
  const facturaIdsEncontrados = new Set(facturas.map((factura) => Number(factura.id_factura)));
  const contratoIdsEncontrados = new Set(contratos.map((contrato) => Number(contrato.id_contrato)));

  entradas.forEach((entrada, index) => {
    if (entrada.id_factura !== null && !facturaIdsEncontrados.has(Number(entrada.id_factura))) {
      throw makeError(`Entrada[${index}]: factura no encontrada`, 404);
    }
    if (entrada.id_contrato !== null && !contratoIdsEncontrados.has(Number(entrada.id_contrato))) {
      throw makeError(`Entrada[${index}]: contrato no encontrado`, 404);
    }
  });
};

const applyStockDeltas = async (deltas, transaction) => {
  const productIds = Object.keys(deltas)
    .map(Number)
    .filter((id) => Number.isInteger(id))
    .sort((a, b) => a - b);
  if (productIds.length === 0) return;

  const products = await Producto.findAll({
    where: { id_producto: { [Op.in]: productIds } },
    order: [['id_producto', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  const productsById = new Map(products.map((product) => [String(product.id_producto), product]));

  for (const id of productIds) {
    const product = productsById.get(String(id));
    if (!product) throw makeError(`Producto ${id} no encontrado`, 404);
    const nextStock = round2(Number(product.cantidadExistencia || 0) + deltas[id]);
    if (nextStock < 0) {
      throw makeError(`Stock insuficiente para eliminar o actualizar la entrada del producto ${product.nombre}`);
    }
    await product.update({ cantidadExistencia: nextStock }, { transaction });
  }
};

const addEntradaDeltas = (deltas, entradas, multiplier) => {
  for (const entrada of entradas) {
    const productId = String(entrada.id_producto);
    deltas[productId] = (deltas[productId] || 0) + multiplier * Number(entrada.cantidadEntrada);
  }
};

const normalizeError = (error, operation) => {
  console.error(`Error en ${operation}:`, error);
  if (error.errors && Array.isArray(error.errors)) {
    if (!error.status) {
      error.status = error.name === 'SequelizeValidationError' ? 400 : 500;
      if (error.name === 'SequelizeValidationError') {
        error.errors = error.errors.map((validationError) => validationError.message);
      }
    }
    return error;
  }
  const status = error.status || (error.name === 'SequelizeForeignKeyConstraintError' ? 400 : 500);
  const wrapped = makeError(error.message || `Error interno al ${operation}`, status);
  return wrapped;
};

const getAllEntradaListas = async () => {
  try {
    return await EntradaLista.findAll({ include: listaIncludes, order: [['createdAt', 'DESC']] });
  } catch (error) {
    throw normalizeError(error, 'obtener listas de entradas');
  }
};

const getEntradaListaById = async (id) => {
  try {
    return await EntradaLista.findByPk(id, { include: listaIncludes });
  } catch (error) {
    throw normalizeError(error, 'obtener la lista de entradas');
  }
};

const createEntradaLista = async (data) => {
  try {
    if (!Array.isArray(data.entradas) || data.entradas.length === 0) {
      throw makeError('Se requiere un arreglo no vacío de entradas');
    }
    const entradas = data.entradas.map(validateEntrada);

    return await sequelize.transaction(async (transaction) => {
      await validateEntidad(data.id_entidad, transaction);
      await validateEntradaReferences(entradas, transaction);
      const lista = await EntradaLista.create({
        id_entidad: data.id_entidad === undefined ? null : data.id_entidad,
        nota: data.nota === undefined ? null : data.nota,
      }, { transaction });

      const deltas = {};
      addEntradaDeltas(deltas, entradas, 1);
      await applyStockDeltas(deltas, transaction);

      for (const entrada of entradas) {
        await Entrada.create({ ...entrada, id_entrada_lista: lista.id_entrada_lista }, { transaction });
      }

      return await EntradaLista.findByPk(lista.id_entrada_lista, { include: listaIncludes, transaction });
    });
  } catch (error) {
    throw normalizeError(error, 'crear lista de entradas');
  }
};

const updateEntradaLista = async (id, data) => {
  try {
    if (data.entradas !== undefined && !Array.isArray(data.entradas)) {
      throw makeError('entradas debe ser un arreglo');
    }
    const nuevasEntradas = data.entradas === undefined
      ? undefined
      : data.entradas.map(validateEntrada);

    return await sequelize.transaction(async (transaction) => {
      const lista = await EntradaLista.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!lista) return null;

      if (data.id_entidad !== undefined) {
        await validateEntidad(data.id_entidad, transaction);
        lista.id_entidad = data.id_entidad;
      }
      if (data.nota !== undefined) lista.nota = data.nota;

      if (nuevasEntradas !== undefined) {
        await validateEntradaReferences(nuevasEntradas, transaction);
        const entradasAnteriores = await Entrada.findAll({
          where: { id_entrada_lista: id },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        const deltas = {};
        addEntradaDeltas(deltas, entradasAnteriores, -1);
        addEntradaDeltas(deltas, nuevasEntradas, 1);
        await applyStockDeltas(deltas, transaction);

        await Entrada.destroy({ where: { id_entrada_lista: id }, transaction });
        for (const entrada of nuevasEntradas) {
          await Entrada.create({ ...entrada, id_entrada_lista: lista.id_entrada_lista }, { transaction });
        }
      }

      await lista.save({ transaction });
      return await EntradaLista.findByPk(id, { include: listaIncludes, transaction });
    });
  } catch (error) {
    throw normalizeError(error, 'actualizar lista de entradas');
  }
};

const deleteEntradaLista = async (id) => {
  try {
    return await sequelize.transaction(async (transaction) => {
      const lista = await EntradaLista.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!lista) return false;

      const entradas = await Entrada.findAll({
        where: { id_entrada_lista: id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const deltas = {};
      addEntradaDeltas(deltas, entradas, -1);
      await applyStockDeltas(deltas, transaction);

      await Entrada.destroy({ where: { id_entrada_lista: id }, transaction });
      await lista.destroy({ transaction });
      return true;
    });
  } catch (error) {
    throw normalizeError(error, 'eliminar lista de entradas');
  }
};

const filterEntradaListas = async (filters = {}, page = 1, limit = 10) => {
  try {
    const where = {};
    if (filters.id_entidad !== undefined) where.id_entidad = filters.id_entidad;
    if (filters.nota_lista) where.nota = { [Op.iLike]: `%${filters.nota_lista}%` };

    const entradaWhere = {};
    if (filters.id_producto) entradaWhere.id_producto = filters.id_producto;
    if (filters.id_contrato !== undefined) entradaWhere.id_contrato = filters.id_contrato;

    for (const field of ['cantidadEntrada', 'costo', 'costo_usd']) {
      const range = filters[field];
      if (!range) continue;

      const condition = {};
      if (range.min !== undefined) condition[Op.gte] = range.min;
      if (range.max !== undefined) condition[Op.lte] = range.max;
      if (Object.keys(condition).length > 0) entradaWhere[field] = condition;
    }

    if (filters.nota) entradaWhere.nota = { [Op.iLike]: `%${filters.nota.toLowerCase()}%` };
    if (filters.fecha_desde || filters.fecha_hasta) {
      entradaWhere.fecha = {};
      if (filters.fecha_desde) entradaWhere.fecha[Op.gte] = new Date(filters.fecha_desde);
      if (filters.fecha_hasta) entradaWhere.fecha[Op.lte] = new Date(filters.fecha_hasta);
    }

    const entradasInclude = {
      model: Entrada,
      as: 'entradas',
      include: entradaIncludes,
    };
    if (Object.keys(entradaWhere).length > 0) {
      entradasInclude.where = entradaWhere;
      entradasInclude.required = true;
    }

    const result = await EntradaLista.findAndCountAll({
      where,
      include: [
        { model: Entidad, as: 'entidad' },
        entradasInclude,
      ],
      distinct: true,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit),
    });
    const totalPages = Math.ceil(result.count / Number(limit));
    return {
      listas: result.rows,
      pagination: {
        total: result.count,
        totalPages,
        currentPage: Number(page),
        limit: Number(limit),
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1,
      },
    };
  } catch (error) {
    throw normalizeError(error, 'filtrar listas de entradas');
  }
};

module.exports = {
  getAllEntradaListas,
  getEntradaListaById,
  createEntradaLista,
  updateEntradaLista,
  deleteEntradaLista,
  filterEntradaListas,
};
