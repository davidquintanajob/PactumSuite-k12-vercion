// controllers/retiroController.js
const retiroService = require('../services/retiroService');
const Usuario = require('../models/usuario');

/**
 * Obtener todos los retiros
 */
const getRetiros = async (req, res) => {
  try {
    const retiros = await retiroService.getAllRetiros();

    if (!retiros || retiros.length === 0) {
      return res.status(200).json([]);
    }

    return res.status(200).json(retiros);
  } catch (error) {
    console.error("Error al obtener los retiros:", error);
    return res.status(500).json({ errors: ["Error al obtener los retiros"] });
  }
};

/**
 * Obtener un retiro por ID
 */
const getRetiroById = async (req, res) => {
  const { id } = req.params;
  try {
    const retiro = await retiroService.getRetiroById(id);

    if (!retiro) {
      return res.status(404).json({ errors: ["Retiro no encontrado"] });
    }

    return res.status(200).json(retiro);
  } catch (error) {
    console.error("Error al obtener el retiro:", error);
    return res.status(500).json({ errors: ["Error al obtener el retiro"] });
  }
};

/**
 * Crear un nuevo retiro
 */
const createRetiro = async (req, res) => {
  const { cantidad_retirada_cup, cantidad_retirada_usd, cambio_moneda, motivo, fecha, id_usuario } = req.body;
  const errors = [];

  // Validar campos requeridos
  if (cantidad_retirada_cup === undefined || cantidad_retirada_usd === undefined || !cambio_moneda || !motivo || !fecha || !id_usuario) {
    errors.push("Los campos obligatorios son: cantidad_retirada_cup, cantidad_retirada_usd, cambio_moneda, motivo, fecha, id_usuario");
  }

  // Validar cantidad_retirada_cup
  if (cantidad_retirada_cup !== undefined) {
    if (typeof cantidad_retirada_cup !== 'number' && typeof cantidad_retirada_cup !== 'string') {
      errors.push("cantidad_retirada_cup debe ser un número");
    } else if (parseFloat(cantidad_retirada_cup) < 0) {
      errors.push("cantidad_retirada_cup no puede ser negativo");
    }
  }

  // Validar cantidad_retirada_usd
  if (cantidad_retirada_usd !== undefined) {
    if (typeof cantidad_retirada_usd !== 'number' && typeof cantidad_retirada_usd !== 'string') {
      errors.push("cantidad_retirada_usd debe ser un número");
    } else if (parseFloat(cantidad_retirada_usd) < 0) {
      errors.push("cantidad_retirada_usd no puede ser negativo");
    }
  }

  // Validar cambio_moneda
  if (cambio_moneda) {
    if (typeof cambio_moneda !== 'number' && typeof cambio_moneda !== 'string') {
      errors.push("cambio_moneda debe ser un número");
    } else if (parseFloat(cambio_moneda) <= 0) {
      errors.push("cambio_moneda debe ser mayor a 0");
    }
  }

  // Validar motivo
  if (motivo) {
    if (typeof motivo !== 'string') {
      errors.push("El motivo debe ser un texto");
    } else if (motivo.trim().length === 0) {
      errors.push("El motivo no puede estar vacío");
    } else if (motivo.length > 500) {
      errors.push("El motivo no puede exceder 500 caracteres");
    }
  }

  // Validar fecha
  if (fecha) {
    const fechaObj = new Date(fecha);
    if (isNaN(fechaObj.getTime())) {
      errors.push("La fecha debe ser válida (formato: YYYY-MM-DD)");
    }
  }

  // Validar id_usuario
  if (id_usuario) {
    if (typeof id_usuario !== 'number' && typeof id_usuario !== 'string') {
      errors.push("id_usuario debe ser un número");
    } else if (parseInt(id_usuario) <= 0) {
      errors.push("id_usuario debe ser mayor a 0");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    // Verificar que el usuario exista
    const usuario = await Usuario.findOne({ where: { id_usuario } });
    if (!usuario) {
      return res.status(404).json({ errors: ["El usuario especificado no existe"] });
    }

    const retiro = await retiroService.createRetiro(
      parseFloat(cantidad_retirada_cup),
      parseFloat(cantidad_retirada_usd),
      parseFloat(cambio_moneda),
      motivo,
      fecha,
      id_usuario
    );

    return res.status(201).json({
      message: "Retiro creado exitosamente",
      data: retiro
    });
  } catch (error) {
    console.error("Error al crear el retiro:", error);
    return res.status(500).json({ errors: ["Error al crear el retiro"] });
  }
};

/**
 * Actualizar un retiro
 */
const updateRetiro = async (req, res) => {
  const { id } = req.params;
  const { cantidad_retirada_cup, cantidad_retirada_usd, cambio_moneda, motivo, fecha } = req.body;
  const errors = [];

  // Validar cantidad_retirada_cup
  if (cantidad_retirada_cup !== undefined) {
    if (typeof cantidad_retirada_cup !== 'number' && typeof cantidad_retirada_cup !== 'string') {
      errors.push("cantidad_retirada_cup debe ser un número");
    } else if (parseFloat(cantidad_retirada_cup) < 0) {
      errors.push("cantidad_retirada_cup no puede ser negativo");
    }
  }

  // Validar cantidad_retirada_usd
  if (cantidad_retirada_usd !== undefined) {
    if (typeof cantidad_retirada_usd !== 'number' && typeof cantidad_retirada_usd !== 'string') {
      errors.push("cantidad_retirada_usd debe ser un número");
    } else if (parseFloat(cantidad_retirada_usd) < 0) {
      errors.push("cantidad_retirada_usd no puede ser negativo");
    }
  }

  // Validar cambio_moneda
  if (cambio_moneda !== undefined) {
    if (typeof cambio_moneda !== 'number' && typeof cambio_moneda !== 'string') {
      errors.push("cambio_moneda debe ser un número");
    } else if (parseFloat(cambio_moneda) <= 0) {
      errors.push("cambio_moneda debe ser mayor a 0");
    }
  }

  // Validar motivo
  if (motivo !== undefined) {
    if (typeof motivo !== 'string') {
      errors.push("El motivo debe ser un texto");
    } else if (motivo.trim().length === 0) {
      errors.push("El motivo no puede estar vacío");
    } else if (motivo.length > 500) {
      errors.push("El motivo no puede exceder 500 caracteres");
    }
  }

  // Validar fecha
  if (fecha !== undefined) {
    const fechaObj = new Date(fecha);
    if (isNaN(fechaObj.getTime())) {
      errors.push("La fecha debe ser válida (formato: YYYY-MM-DD)");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const retiro = await retiroService.updateRetiro(
      id,
      cantidad_retirada_cup !== undefined ? parseFloat(cantidad_retirada_cup) : undefined,
      cantidad_retirada_usd !== undefined ? parseFloat(cantidad_retirada_usd) : undefined,
      cambio_moneda !== undefined ? parseFloat(cambio_moneda) : undefined,
      motivo,
      fecha
    );

    return res.status(200).json(retiro);
  } catch (error) {
    console.error("Error al actualizar el retiro:", error);
    if (error.status === 404) {
      return res.status(404).json({ errors: error.errors });
    }
    return res.status(500).json({ errors: ["Error al actualizar el retiro"] });
  }
};

/**
 * Eliminar un retiro
 */
const deleteRetiro = async (req, res) => {
  const { id } = req.params;

  try {
    const retiro = await retiroService.deleteRetiro(id);

    return res.status(200).json({
      message: "Retiro eliminado exitosamente",
      retiro: {
        id_retiro: retiro.id_retiro,
        cantidad_retirada_cup: retiro.cantidad_retirada_cup,
        cantidad_retirada_usd: retiro.cantidad_retirada_usd,
        motivo: retiro.motivo
      }
    });
  } catch (error) {
    console.error("Error al eliminar el retiro:", error);
    if (error.status === 404) {
      return res.status(404).json({ errors: error.errors });
    }
    return res.status(500).json({ errors: ["Error al eliminar el retiro"] });
  }
};

/**
 * Filtrar retiros por motivo y rango de fecha con paginación opcional
 */
const filterRetiros = async (req, res) => {
  try {
    const filters = req.body;
    const page = req.params.page;
    const limit = req.params.limit;

    // Validar parámetros de paginación solo si no son "null"
    if (page !== 'null' && page !== undefined) {
      const pageNum = parseInt(page);
      if (isNaN(pageNum) || pageNum < 1) {
        return res.status(400).json({
          errors: ["El número de página debe ser mayor a 0"]
        });
      }
    }

    if (limit !== 'null' && limit !== undefined) {
      const limitNum = parseInt(limit);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({
          errors: ["El límite debe estar entre 1 y 100"]
        });
      }
    }

    const result = await retiroService.filterRetiros(filters, page, limit);

    res.status(200).json({
      message: "Retiros filtrados exitosamente",
      data: result.retiros,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error en el controlador al filtrar retiros:', error);
    res.status(500).json({
      errors: ["Error al filtrar retiros"]
    });
  }
};

module.exports = {
  getRetiros,
  getRetiroById,
  createRetiro,
  updateRetiro,
  deleteRetiro,
  filterRetiros,
};
