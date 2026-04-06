// services/retiroService.js

const Retiro = require("../models/retiro");
const { Op } = require('sequelize');

/**
 * Obtener todos los retiros
 */
const getAllRetiros = async () => {
  try {
    return await Retiro.findAll({
      include: [{
        association: 'usuario',
        attributes: ['id_usuario', 'nombre', 'nombre_usuario']
      }]
    });
  } catch (error) {
    console.log("Error en los servicios de getAllRetiros: ", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener retiros');
      err.errors = [error.message || 'Error interno al obtener retiros'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

/**
 * Obtener un retiro por ID
 */
const getRetiroById = async (id) => {
  try {
    return await Retiro.findOne({
      where: { id_retiro: id },
      include: [{
        association: 'usuario',
        attributes: ['id_usuario', 'nombre', 'nombre_usuario']
      }]
    });
  } catch (error) {
    console.log("Error en los servicios de getRetiroById: ", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener retiro');
      err.errors = [error.message || 'Error interno al obtener retiro'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

/**
 * Crear un nuevo retiro
 */
const createRetiro = async (cantidad_retirada_cup, cantidad_retirada_usd, cambio_moneda, motivo, fecha, id_usuario) => {
  try {
    const retiro = await Retiro.create({
      cantidad_retirada_cup,
      cantidad_retirada_usd,
      cambio_moneda,
      motivo,
      fecha,
      id_usuario
    });
    return retiro;
  } catch (error) {
    console.log("Error en los servicios de createRetiro: ", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al crear retiro');
      err.errors = [error.message || 'Error interno al crear retiro'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

/**
 * Actualizar un retiro
 */
const updateRetiro = async (id, cantidadRetiradaCup, cantidadRetiradaUsd, cambioMoneda, motivo, fecha) => {
  try {
    const retiro = await Retiro.findOne({
      where: { id_retiro: id }
    });

    if (!retiro) {
      const err = new Error('Retiro no encontrado');
      err.errors = ['Retiro no encontrado'];
      err.status = 404;
      throw err;
    }

    if (cantidadRetiradaCup !== undefined) retiro.cantidad_retirada_cup = cantidadRetiradaCup;
    if (cantidadRetiradaUsd !== undefined) retiro.cantidad_retirada_usd = cantidadRetiradaUsd;
    if (cambioMoneda !== undefined) retiro.cambio_moneda = cambioMoneda;
    if (motivo !== undefined) retiro.motivo = motivo;
    if (fecha !== undefined) retiro.fecha = fecha;

    await retiro.save();
    return retiro;
  } catch (error) {
    console.log("Error en los servicios de updateRetiro: ", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al actualizar retiro');
      err.errors = [error.message || 'Error interno al actualizar retiro'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

/**
 * Eliminar un retiro
 */
const deleteRetiro = async (id) => {
  try {
    const retiro = await Retiro.findOne({
      where: { id_retiro: id }
    });

    if (!retiro) {
      const err = new Error('Retiro no encontrado');
      err.errors = ['Retiro no encontrado'];
      err.status = 404;
      throw err;
    }

    await retiro.destroy();
    return retiro;
  } catch (error) {
    console.log("Error en los servicios de deleteRetiro: ", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al eliminar retiro');
      err.errors = [error.message || 'Error interno al eliminar retiro'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

/**
 * Filtrar retiros por motivo, rango de fecha con paginación opcional
 */
const filterRetiros = async (filters, page, limit) => {
  try {
    const whereClause = {};

    // Filtrar por motivo (case-insensitive)
    if (filters.motivo) {
      whereClause.motivo = { [Op.iLike]: `%${filters.motivo}%` };
    }

    // Filtrar por rango de fecha
    if (filters.fecha) {
      const dateConditions = {};
      if (filters.fecha.inicio) {
        // Convertir a Date y establecer a medianoche
        const startDate = new Date(filters.fecha.inicio);
        startDate.setHours(0, 0, 0, 0);
        dateConditions[Op.gte] = startDate;
      }
      if (filters.fecha.fin) {
        // Convertir a Date y establecer a fin del día
        const endDate = new Date(filters.fecha.fin);
        endDate.setHours(23, 59, 59, 999);
        dateConditions[Op.lte] = endDate;
      }
      if (Object.keys(dateConditions).length > 0) {
        whereClause.fecha = dateConditions;
      }
    }

    // Validar si page o limit es "null" para devolver todo sin paginación
    const skipPagination = page === 'null' || limit === 'null';

    let options = {
      where: whereClause,
      order: [['createdAt', 'DESC']],
      include: [{
        association: 'usuario',
        attributes: ['id_usuario', 'nombre', 'nombre_usuario']
      }]
    };

    if (!skipPagination) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      const offset = (pageNum - 1) * limitNum;

      options.limit = limitNum;
      options.offset = offset;

      const totalCount = await Retiro.count({ where: whereClause });
      const retiros = await Retiro.findAll(options);

      const totalPages = Math.ceil(totalCount / limitNum);
      const hasNextPage = pageNum < totalPages;
      const hasPrevPage = pageNum > 1;

      return {
        retiros,
        pagination: {
          total: totalCount,
          totalPages,
          currentPage: pageNum,
          limit: limitNum,
          hasNextPage,
          hasPrevPage
        }
      };
    } else {
      // Sin paginación, devolver todos los resultados
      const retiros = await Retiro.findAll(options);
      return {
        retiros,
        pagination: {
          total: retiros.length,
          totalPages: 1,
          currentPage: 1,
          limit: retiros.length,
          hasNextPage: false,
          hasPrevPage: false
        }
      };
    }
  } catch (error) {
    console.error("Error en el servicio de filtrar retiros:", error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al filtrar retiros');
      err.errors = [error.message || 'Error interno al filtrar retiros'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

// Exportar las funciones
module.exports = {
  getAllRetiros,
  getRetiroById,
  createRetiro,
  updateRetiro,
  deleteRetiro,
  filterRetiros,
};
