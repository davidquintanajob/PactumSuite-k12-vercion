const Entidad = require("../models/entidad.js");
const Contrato = require("../models/contrato.js");
const TipoContrato = require("../models/tipo_contrato.js");
const Oferta = require("../models/oferta.js");
const TrabajadorAutorizado = require("../models/trabajador_autorizado.js");
const FacturaAuxiliar = require("../models/factura_auxiliar.js");
const sequelize = require("../helpers/database.js");
const fs = require("fs/promises");
const {
  parseBase64File,
  saveFacturaAuxiliarFile,
  stageFileForDeletion,
  restoreStagedFile,
  removeStagedFile,
} = require("../helpers/facturaAuxiliarFiles");
const { ValidationError } = require('sequelize');
const { Op } = require('sequelize');

const validateFacturasAuxiliares = (facturas) => {
  if (!Array.isArray(facturas)) {
    const error = new Error("facturas_auxiliares debe ser un arreglo");
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }

  return facturas.map((factura, index) => {
    if (!factura || typeof factura !== "object" || Array.isArray(factura)) {
      const error = new Error(`facturas_auxiliares[${index}] debe ser un objeto`);
      error.status = 400;
      error.errors = [error.message];
      throw error;
    }
    if (factura.nota !== undefined && factura.nota !== null && typeof factura.nota !== "string") {
      const error = new Error(`facturas_auxiliares[${index}].nota debe ser una cadena o null`);
      error.status = 400;
      error.errors = [error.message];
      throw error;
    }
    if (typeof factura.nota === "string" && factura.nota.length > 255) {
      const error = new Error(`facturas_auxiliares[${index}].nota no puede superar 255 caracteres`);
      error.status = 400;
      error.errors = [error.message];
      throw error;
    }

    const parsedFile = parseBase64File(factura.archivo);
    return { nota: factura.nota === undefined ? null : factura.nota, parsedFile };
  });
};

const createFacturaAuxiliares = async (idEntidad, items, transaction, createdFiles) => {
  for (const item of items) {
    const storedFile = await saveFacturaAuxiliarFile(idEntidad, item.parsedFile);
    createdFiles.push(storedFile.filePath);
    await FacturaAuxiliar.create({
      id_entidad: idEntidad,
      nota: item.nota,
      url: storedFile.url,
    }, { transaction });
  }
};

const stageFacturaAuxiliares = async (idEntidad, facturas, stagedFiles) => {
  for (const factura of facturas) {
    const stagedFile = await stageFileForDeletion(idEntidad, factura.url);
    if (stagedFile) stagedFiles.push(stagedFile);
  }
};

const removeCreatedFiles = async (createdFiles) => {
  for (const filePath of createdFiles) {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Error al limpiar archivo auxiliar tras rollback:", error);
      }
    }
  }
};

const restoreStagedFiles = async (stagedFiles) => {
  for (const file of stagedFiles.reverse()) {
    await restoreStagedFile(file);
  }
};

const purgeStagedFiles = async (stagedFiles) => {
  for (const file of stagedFiles) {
    try {
      await removeStagedFile(file);
    } catch (error) {
      console.error("La operación de base de datos se confirmó, pero no se pudo eliminar el archivo auxiliar:", error);
      const cleanupError = new Error("La operación se guardó, pero no se pudo eliminar uno o más archivos auxiliares antiguos");
      cleanupError.status = 500;
      cleanupError.errors = [cleanupError.message];
      throw cleanupError;
    }
  }
};

const wrapServiceError = (error, message) => {
  console.error(message, error);
  if (error && Array.isArray(error.errors)) return error;
  const wrapped = new Error(message);
  wrapped.errors = [error.message || "Error interno"];
  wrapped.status = error.status || 500;
  return wrapped;
};

/**
 * Servicio para la gestión de entidades
 * Implementa el patrón Repository para el acceso a datos
 * Sigue el principio de Responsabilidad Única (SRP) al encapsular toda la lógica de negocio relacionada con entidades
 */
const EntidadService = {
  /**
   * Obtiene todas las entidades del sistema
   * @returns {Promise<Array>} Lista de entidades
   */
  getAll: async () => {
    try {
      return await Entidad.findAll({
        include: [{
          model: Contrato,
          as: 'contratos',
          include: [
            {
              model: TipoContrato,
              as: 'tipoContrato'
            },
            {
              model: Oferta,
              as: 'oferta'
            },
            {
              model: TrabajadorAutorizado,
              as: 'trabajadoresAutorizados'
            }
          ]
        }, {
          model: FacturaAuxiliar,
          as: "facturas_auxiliares",
        }]
      });
    } catch (error) {
      console.error("Error en el servicio getAll de entidades:", error);
      const err = new Error('Error al obtener entidades');
      err.errors = [error.message || 'Error interno'];
      err.status = 500;
      throw err;
    }
  },

  /**
   * Obtiene una entidad específica por su ID
   * @param {number} id - ID de la entidad a buscar
   * @returns {Promise<Object|null>} Entidad encontrada o null
   */
  getById: async (id) => {
    try {
      return await Entidad.findByPk(id, {
        include: [{
          model: Contrato,
          as: 'contratos',
          include: [
            {
              model: TipoContrato,
              as: 'tipoContrato'
            },
            {
              model: Oferta,
              as: 'oferta'
            },
            {
              model: TrabajadorAutorizado,
              as: 'trabajadoresAutorizados'
            }
          ]
        }, {
          model: FacturaAuxiliar,
          as: "facturas_auxiliares",
        }]
      });
    } catch (error) {
      console.error("Error en el servicio getById de entidades:", error);
      const err = new Error('Error al obtener entidad');
      err.errors = [error.message || 'Error interno'];
      err.status = 500;
      throw err;
    }
  },

  /**
   * Valida los datos de una entidad antes de crearla o actualizarla
   * @param {Object} data - Datos de la entidad a validar
   * @returns {Array} Lista de errores encontrados
   */
  validateEntidad: (data) => {
    const errors = [];

    // Validar nombre (requerido)
    if (!data.nombre || data.nombre.trim() === '') {
      errors.push('El nombre de la entidad es requerido');
    }

    // Validar cuenta bancaria si está presente
    if (data.cuenta_bancaria) {
      const accountRegex = /^[0-9-]{10,20}$/;
      if (!accountRegex.test(data.cuenta_bancaria)) {
        errors.push('El formato de la cuenta bancaria no es válido');
      }
    }

    // Nota: Los campos 'consecutivo' y 'organismo' son opcionales y no requieren validación especial.

    return errors;
  },

  /**
   * Crea una nueva entidad
   * @param {Object} data - Datos de la entidad a crear
   * @returns {Promise<Object>} Entidad creada
   * @throws {Error} Si hay errores de validación
   */
  create: async (data) => {
    const { facturas_auxiliares = [], ...entidadData } = data;
    const validatedFacturas = validateFacturasAuxiliares(facturas_auxiliares);
    const createdFiles = [];
    let committed = false;
    try {
      // Validar datos
      const validationErrors = EntidadService.validateEntidad(entidadData);
      if (validationErrors.length > 0) {
        // Throw a structured error so controllers can return only the array
        const err = new Error('Validation failed');
        err.errors = validationErrors;
        err.status = 400;
        throw err;
      }

      // Verificar si ya existe una entidad con el mismo nombre
      let idEntidad;
      await sequelize.transaction(async (transaction) => {
        const existingEntidad = await Entidad.findOne({ where: { nombre: entidadData.nombre }, transaction });
        if (existingEntidad) {
          const err = new Error('Entidad duplicada');
          err.errors = ['Ya existe una entidad con ese nombre'];
          err.status = 400;
          throw err;
        }

        if (entidadData.consecutivo) {
          const existingConsecutivo = await Entidad.findOne({ where: { consecutivo: entidadData.consecutivo }, transaction });
          if (existingConsecutivo) {
            const err = new Error('Entidad duplicada');
            err.errors = ['Ya existe una entidad con ese consecutivo'];
            err.status = 400;
            throw err;
          }
        }

        const entidad = await Entidad.create(entidadData, { transaction });
        idEntidad = entidad.id_entidad;
        await createFacturaAuxiliares(idEntidad, validatedFacturas, transaction, createdFiles);
      });
      committed = true;

      return await EntidadService.getById(idEntidad);
    } catch (error) {
      if (!committed) await removeCreatedFiles(createdFiles);
      console.error("Error en el servicio create de entidades:", error);
      if (error instanceof ValidationError) {
        const messages = error.errors.map(e => e.message);
        const err = new Error('Sequelize validation error');
        err.errors = messages;
        err.status = 400;
        throw err;
      }
      // If the error already has an errors array, rethrow as is
      if (error && Array.isArray(error.errors)) {
        throw error;
      }
      // For unexpected errors, wrap into an array to keep API shape
      const err = new Error('Internal error');
      err.errors = [error.message || 'Error interno'];
      err.status = 500;
      throw err;
    }
  },

  /**
   * Actualiza una entidad existente
   * @param {number} id - ID de la entidad a actualizar
   * @param {Object} data - Datos a actualizar
   * @returns {Promise<Object|null>} Entidad actualizada o null si no existe
   * @throws {Error} Si hay errores de validación
   */
  update: async (id, data) => {
    const { facturas_auxiliares, ...entidadData } = data;
    const validatedFacturas = facturas_auxiliares === undefined
      ? undefined
      : validateFacturasAuxiliares(facturas_auxiliares);
    const createdFiles = [];
    const stagedFiles = [];
    let committed = false;
    try {
      // Validar datos
      const validationErrors = EntidadService.validateEntidad(entidadData);
      if (validationErrors.length > 0) {
        const err = new Error('Validation failed');
        err.errors = validationErrors;
        err.status = 400;
        throw err;
      }

      let found = false;
      await sequelize.transaction(async (transaction) => {
        const entidad = await Entidad.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!entidad) return;
        found = true;

        if (entidadData.nombre && entidadData.nombre !== entidad.nombre) {
          const existingEntidad = await Entidad.findOne({ where: { nombre: entidadData.nombre }, transaction });
          if (existingEntidad) {
            const err = new Error('Entidad duplicada');
            err.errors = ['Ya existe una entidad con ese nombre'];
            err.status = 400;
            throw err;
          }
        }

        if (entidadData.consecutivo && entidadData.consecutivo !== entidad.consecutivo) {
          const existingConsecutivo = await Entidad.findOne({ where: { consecutivo: entidadData.consecutivo }, transaction });
          if (existingConsecutivo) {
            const err = new Error('Entidad duplicada');
            err.errors = ['Ya existe una entidad con ese consecutivo'];
            err.status = 400;
            throw err;
          }
        }

        await entidad.update(entidadData, { transaction });
        if (validatedFacturas !== undefined) {
          const oldFacturas = await FacturaAuxiliar.findAll({
            where: { id_entidad: id },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          await stageFacturaAuxiliares(id, oldFacturas, stagedFiles);
          await FacturaAuxiliar.destroy({ where: { id_entidad: id }, transaction });
          await createFacturaAuxiliares(id, validatedFacturas, transaction, createdFiles);
        }
      });
      committed = true;

      if (!found) {
        await restoreStagedFiles(stagedFiles);
        return null;
      }
      await purgeStagedFiles(stagedFiles);
      return await EntidadService.getById(id);
    } catch (error) {
      if (!committed) {
        await removeCreatedFiles(createdFiles);
        await restoreStagedFiles(stagedFiles);
      }
      console.error("Error en el servicio update de entidades:", error);
      if (error instanceof ValidationError) {
        const messages = error.errors.map(e => e.message);
        const err = new Error('Sequelize validation error');
        err.errors = messages;
        err.status = 400;
        throw err;
      }
      if (error && Array.isArray(error.errors)) {
        throw error;
      }
      const err = new Error('Internal error');
      err.errors = [error.message || 'Error interno'];
      err.status = 500;
      throw err;
    }
  },

  /**
   * Elimina una entidad
   * @param {number} id - ID de la entidad a eliminar
   * @returns {Promise<boolean>} true si se eliminó, false si no existe
   */
  delete: async (id) => {
    const stagedFiles = [];
    let committed = false;
    try {
      let found = false;
      await sequelize.transaction(async (transaction) => {
        const entidad = await Entidad.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!entidad) return;
        found = true;
        const facturas = await FacturaAuxiliar.findAll({
          where: { id_entidad: id },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        await stageFacturaAuxiliares(id, facturas, stagedFiles);
        await FacturaAuxiliar.destroy({ where: { id_entidad: id }, transaction });
        await entidad.destroy({ transaction });
      });
      committed = true;
      if (!found) {
        await restoreStagedFiles(stagedFiles);
        return false;
      }
      await purgeStagedFiles(stagedFiles);
      return true;
    } catch (error) {
      if (!committed) await restoreStagedFiles(stagedFiles);
      console.error("Error en el servicio delete de entidades:", error);
      throw wrapServiceError(error, "Error al eliminar entidad");
    }
  },



  /**
   * Filtra entidades por múltiples criterios con paginación
   * @param {Object} filters - Objeto con los criterios de filtrado
   * @param {number} page - Número de página (comienza en 1)
   * @param {number} limit - Número de elementos por página
   * @returns {Object} Objeto con las entidades filtradas y datos de paginación
   */
  filterEntidades: async (filters, page = 1, limit = 10) => {
    try {
      const offset = (page - 1) * limit;
      
      // Construir el whereClause para los filtros
      const whereClause = {};
      for (const [key, value] of Object.entries(filters)) {
        if (value) {
          whereClause[key] = {
            [Op.iLike]: `%${value}%`
          };
        }
      }

      // Obtener el total de registros que coinciden con los filtros
      const total = await Entidad.count({ where: whereClause });

      // Obtener las entidades con paginación
      const entidades = await Entidad.findAll({
        where: whereClause,
        include: [{
          model: Contrato,
          as: 'contratos',
          include: [
            {
              model: TipoContrato,
              as: 'tipoContrato'
            },
            {
              model: Oferta,
              as: 'oferta'
            },
            {
              model: TrabajadorAutorizado,
              as: 'trabajadoresAutorizados'
            }
          ]
        }, {
          model: FacturaAuxiliar,
          as: "facturas_auxiliares",
        }],
        limit,
        offset,
        order: [['createdAt', 'DESC']]
      });

      return {
        entidades,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error("Error en filterEntidades:", error);
      const err = new Error('Error al filtrar entidades');
      err.errors = [error.message || 'Error interno'];
      err.status = 500;
      throw err;
    }
  }
};

module.exports = EntidadService; 