const entradaListaService = require('../services/entradaListaService');

const getEntradaListas = async (req, res) => {
  try {
    return res.status(200).json(await entradaListaService.getAllEntradaListas());
  } catch (error) {
    console.error('Error al obtener las listas de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al obtener las listas de entradas'] });
  }
};

const getEntradaListaById = async (req, res) => {
  try {
    const lista = await entradaListaService.getEntradaListaById(req.params.id);
    if (!lista) return res.status(404).json({ errors: ['Lista de entradas no encontrada'] });
    return res.status(200).json(lista);
  } catch (error) {
    console.error('Error al obtener la lista de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al obtener la lista de entradas'] });
  }
};

const validateListaBody = (body, isUpdate) => {
  const errors = [];
  if (!isUpdate && (!Array.isArray(body.entradas) || body.entradas.length === 0)) {
    errors.push('Se requiere un arreglo no vacío de entradas');
  } else if (isUpdate && body.entradas !== undefined && !Array.isArray(body.entradas)) {
    errors.push('entradas debe ser un arreglo');
  }
  if (body.nota !== undefined && body.nota !== null && typeof body.nota !== 'string') {
    errors.push('nota debe ser una cadena o null');
  }
  if (body.id_entidad !== undefined && body.id_entidad !== null
    && (!['number', 'string'].includes(typeof body.id_entidad)
      || !Number.isInteger(Number(body.id_entidad))
      || Number(body.id_entidad) <= 0)) {
    errors.push('id_entidad debe ser un entero positivo o null');
  }
  return errors;
};

const createEntradaLista = async (req, res) => {

  console.log("Creating entrada with body:", req.body);
  const body = req.body || {};
  const errors = validateListaBody(body, false);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const lista = await entradaListaService.createEntradaLista(body);
    return res.status(201).json(lista);
  } catch (error) {
    console.error('Error al crear la lista de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al crear la lista de entradas'] });
  }
};

const updateEntradaLista = async (req, res) => {
  const body = req.body || {};
  const errors = validateListaBody(body, true);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const lista = await entradaListaService.updateEntradaLista(req.params.id, body);
    if (!lista) return res.status(404).json({ errors: ['Lista de entradas no encontrada'] });
    return res.status(200).json(lista);
  } catch (error) {
    console.error('Error al actualizar la lista de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al actualizar la lista de entradas'] });
  }
};

const deleteEntradaLista = async (req, res) => {
  try {
    const deleted = await entradaListaService.deleteEntradaLista(req.params.id);
    if (!deleted) return res.status(404).json({ errors: ['Lista de entradas no encontrada'] });
    return res.status(200).json({ message: 'Lista de entradas eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar la lista de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al eliminar la lista de entradas'] });
  }
};

const filterEntradaListas = async (req, res) => {
  const page = parseInt(req.params.page, 10);
  const limit = parseInt(req.params.limit, 10);
  if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 1000) {
    return res.status(400).json({ errors: ['page debe ser mayor a 0 y limit debe estar entre 1 y 1000'] });
  }
  try {
    const result = await entradaListaService.filterEntradaListas(req.body || {}, page, limit);
    return res.status(200).json({ data: result.listas, pagination: result.pagination });
  } catch (error) {
    console.error('Error al filtrar las listas de entradas:', error);
    return res.status(error.status || 500).json({ errors: error.errors || ['Error al filtrar las listas de entradas'] });
  }
};

module.exports = {
  getEntradaListas,
  getEntradaListaById,
  createEntradaLista,
  updateEntradaLista,
  deleteEntradaLista,
  filterEntradaListas,
};
