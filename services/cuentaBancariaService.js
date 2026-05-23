const { UniqueConstraintError, ValidationError, Op } = require('sequelize');
const sequelize = require('../helpers/database');
const CuentaBancaria = require("../models/cuenta_bancaria");
const Venta = require('../models/venta');

const mapCuentaBancariaErrorMessages = (error) => {
  if (!error.errors || !Array.isArray(error.errors)) return [error.message || 'Error inválido'];

  return error.errors.map((e) => {
    if (error instanceof UniqueConstraintError && e.path === 'prioridad') {
      return `Ya hay una cuenta bancaria con la prioridad ${e.value}`;
    }
    if (error instanceof UniqueConstraintError && e.path === 'cuenta') {
      return `Ya existe una cuenta bancaria con el identificador ${e.value}`;
    }
    return e.message || `${e.path || 'Campo'} inválido`;
  });
};

const getAllCuentaBancarias = async () => {
  try {
    return await CuentaBancaria.findAll({
      order: [['prioridad', 'ASC'], ['id_cuentaBancaria', 'ASC']],
    });
  } catch (error) {
    console.error('Error en getAllCuentaBancarias:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener cuentas bancarias');
      err.errors = [error.message || 'Error interno al obtener cuentas bancarias'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const getCuentaBancariaById = async (id) => {
  try {
    return await CuentaBancaria.findOne({ where: { id_cuentaBancaria: id } });
  } catch (error) {
    console.error('Error en getCuentaBancariaById:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener cuenta bancaria');
      err.errors = [error.message || 'Error interno al obtener cuenta bancaria'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const getCuentaBancariasConVentasMensuales = async (fecha) => {
  try {
    if (!fecha) {
      const err = new Error('Fecha inválida');
      err.errors = ['La fecha debe proporcionarse en formato YYYY-MM-DD'];
      err.status = 400;
      throw err;
    }

    const parsedFecha = new Date(fecha);
    if (Number.isNaN(parsedFecha.getTime())) {
      const err = new Error('Fecha inválida');
      err.errors = ['La fecha debe proporcionarse en formato YYYY-MM-DD'];
      err.status = 400;
      throw err;
    }

    const year = parsedFecha.getUTCFullYear();
    const month = parsedFecha.getUTCMonth();
    const startOfMonth = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));

    return await CuentaBancaria.findAll({
      attributes: [
        'id_cuentaBancaria',
        'cuenta',
        'apodo',
        'limite',
        'prioridad',
        'createdAt',
        'updatedAt',
        [
          sequelize.fn(
            'COALESCE',
            sequelize.fn('SUM', sequelize.literal(
              'CASE WHEN "ventas"."forma_pago" = \'Transferencia CUP\' THEN "ventas"."precio_cobrado" * "ventas"."cantidad" WHEN "ventas"."forma_pago" = \'Efectivo y Transferencia\' THEN "ventas"."cantidad_pagada_transferencia_cup" ELSE 0 END'
            )),
            0
          ),
          'montoVentasMes'
        ]
      ],
      include: [
        {
          model: Venta,
          as: 'ventas',
          attributes: [],
          required: false,
          where: {
            fecha_hora: {
              [Op.between]: [startOfMonth, endOfMonth]
            }
          }
        }
      ],
      group: [
        'cuenta_bancaria.id_cuentaBancaria',
        'cuenta_bancaria.cuenta',
        'cuenta_bancaria.apodo',
        'cuenta_bancaria.limite',
        'cuenta_bancaria.prioridad',
        'cuenta_bancaria.createdAt',
        'cuenta_bancaria.updatedAt'
      ],
      order: [['prioridad', 'ASC'], ['id_cuentaBancaria', 'ASC']]
    });
  } catch (error) {
    console.error('Error en getCuentaBancariasConVentasMensuales:', error);
    if (error.status && error.errors) throw error;
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al obtener cuentas bancarias con ventas mensuales');
      err.errors = [error.message || 'Error interno al obtener cuentas bancarias con ventas mensuales'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const createCuentaBancaria = async (data) => {
  try {
    return await CuentaBancaria.create(data);
  } catch (error) {
    console.error('Error en createCuentaBancaria:', error);
    if (error instanceof UniqueConstraintError || error instanceof ValidationError) {
      const err = new Error('Datos inválidos');
      err.errors = mapCuentaBancariaErrorMessages(error);
      err.status = 400;
      throw err;
    }
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al crear cuenta bancaria');
      err.errors = [error.message || 'Error interno al crear cuenta bancaria'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const updateCuentaBancaria = async (id, data) => {
  try {
    const cuenta = await CuentaBancaria.findOne({ where: { id_cuentaBancaria: id } });
    if (!cuenta) return null;
    await cuenta.update(data);
    return cuenta;
  } catch (error) {
    console.error('Error en updateCuentaBancaria:', error);
    if (error instanceof UniqueConstraintError || error instanceof ValidationError) {
      const err = new Error('Datos inválidos');
      err.errors = mapCuentaBancariaErrorMessages(error);
      err.status = 400;
      throw err;
    }
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al actualizar cuenta bancaria');
      err.errors = [error.message || 'Error interno al actualizar cuenta bancaria'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const deleteCuentaBancaria = async (id) => {
  try {
    const cuenta = await CuentaBancaria.findOne({ where: { id_cuentaBancaria: id } });
    if (!cuenta) return false;
    await cuenta.destroy();
    return true;
  } catch (error) {
    console.error('Error en deleteCuentaBancaria:', error);
    if (!error.errors || !Array.isArray(error.errors)) {
      const err = new Error(error.message || 'Error interno al eliminar cuenta bancaria');
      err.errors = [error.message || 'Error interno al eliminar cuenta bancaria'];
      err.status = error.status || 500;
      throw err;
    }
    throw error;
  }
};

const cuentaBancariaExists = async (id) => {
  try {
    const cuenta = await CuentaBancaria.findOne({ where: { id_cuentaBancaria: id } });
    return !!cuenta;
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

module.exports = {
  getAllCuentaBancarias,
  getCuentaBancariaById,
  getCuentaBancariasConVentasMensuales,
  createCuentaBancaria,
  updateCuentaBancaria,
  deleteCuentaBancaria,
  cuentaBancariaExists,
};
