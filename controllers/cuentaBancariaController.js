const cuentaBancariaService = require('../services/cuentaBancariaService');

const getCuentaBancarias = async (req, res) => {
  try {
    const cuentas = await cuentaBancariaService.getAllCuentaBancarias();
    return res.status(200).json(cuentas || []);
  } catch (error) {
    console.error('Error al obtener cuentas bancarias:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener cuentas bancarias'];
    return res.status(status).json({ errors: errs });
  }
};

const getCuentaBancariaById = async (req, res) => {
  const { id } = req.params;
  try {
    const cuenta = await cuentaBancariaService.getCuentaBancariaById(id);
    if (!cuenta) return res.status(404).json({ errors: ['Cuenta bancaria no encontrada'] });
    return res.status(200).json(cuenta);
  } catch (error) {
    console.error('Error al obtener la cuenta bancaria:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener la cuenta bancaria'];
    return res.status(status).json({ errors: errs });
  }
};

const createCuentaBancaria = async (req, res) => {
  const { cuenta, limite, prioridad, apodo } = req.body || {};
  const errors = [];

  if (!cuenta || String(cuenta).trim() === '') {
    errors.push('La cuenta es obligatoria');
  }

  if (limite === undefined || limite === null || String(limite).trim() === '') {
    errors.push('El límite es obligatorio');
  } else if (Number.isNaN(parseFloat(limite)) || parseFloat(limite) < 0) {
    errors.push('El límite debe ser un número mayor o igual a 0');
  }

  if (prioridad === undefined || prioridad === null || String(prioridad).trim() === '') {
    errors.push('La prioridad es obligatoria');
  } else {
    const prioridadNum = parseInt(prioridad, 10);
    if (Number.isNaN(prioridadNum) || prioridadNum < 1 || prioridadNum > 100) {
      errors.push('La prioridad debe ser un número entero entre 1 y 100');
    }
  }

  if (!apodo || String(apodo).trim() === '') {
    errors.push('El apodo es obligatorio');
  }

  if (errors.length > 0) return res.status(400).json({ errors });

  try {
    const newCuenta = await cuentaBancariaService.createCuentaBancaria({
      cuenta: String(cuenta).trim(),
      limite: parseFloat(limite),
      prioridad: parseInt(prioridad, 10),
      apodo: String(apodo).trim(),
    });
    return res.status(201).json({ data: newCuenta });
  } catch (error) {
    console.error('Error al crear la cuenta bancaria:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al crear la cuenta bancaria'];
    return res.status(status).json({ errors: errs });
  }
};

const updateCuentaBancaria = async (req, res) => {
  const { id } = req.params;
  const { cuenta, limite, prioridad, apodo } = req.body || {};
  const errors = [];

  if (cuenta !== undefined && String(cuenta).trim() === '') {
    errors.push('La cuenta no puede estar vacía');
  }

  if (limite !== undefined && limite !== null && String(limite).trim() !== '') {
    if (Number.isNaN(parseFloat(limite)) || parseFloat(limite) < 0) {
      errors.push('El límite debe ser un número mayor o igual a 0');
    }
  }

  if (prioridad !== undefined && prioridad !== null && String(prioridad).trim() !== '') {
    const prioridadNum = parseInt(prioridad, 10);
    if (Number.isNaN(prioridadNum) || prioridadNum < 1 || prioridadNum > 100) {
      errors.push('La prioridad debe ser un número entero entre 1 y 100');
    }
  }

  if (apodo !== undefined && String(apodo).trim() === '') {
    errors.push('El apodo no puede estar vacío');
  }

  if (errors.length > 0) return res.status(400).json({ errors });

  try {
    const existing = await cuentaBancariaService.getCuentaBancariaById(id);
    if (!existing) return res.status(404).json({ errors: ['Cuenta bancaria no encontrada'] });

    const updateData = {};
    if (cuenta !== undefined) updateData.cuenta = String(cuenta).trim();
    if (limite !== undefined) updateData.limite = parseFloat(limite);
    if (prioridad !== undefined) updateData.prioridad = parseInt(prioridad, 10);
    if (apodo !== undefined) updateData.apodo = String(apodo).trim();

    const updated = await cuentaBancariaService.updateCuentaBancaria(id, updateData);
    return res.status(200).json({ data: updated });
  } catch (error) {
    console.error('Error al actualizar la cuenta bancaria:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al actualizar la cuenta bancaria'];
    return res.status(status).json({ errors: errs });
  }
};

const deleteCuentaBancaria = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await cuentaBancariaService.deleteCuentaBancaria(id);
    if (!deleted) return res.status(404).json({ errors: ['Cuenta bancaria no encontrada'] });
    return res.status(200).json({ message: 'Cuenta bancaria eliminada' });
  } catch (error) {
    console.error('Error al eliminar la cuenta bancaria:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al eliminar la cuenta bancaria'];
    return res.status(status).json({ errors: errs });
  }
};

const getCuentaBancariasPorMes = async (req, res) => {
  const { fecha } = req.params;
  try {
    const cuentas = await cuentaBancariaService.getCuentaBancariasConVentasMensuales(fecha);
    return res.status(200).json(cuentas || []);
  } catch (error) {
    console.error('Error al obtener cuentas bancarias por mes:', error);
    const status = error.status || 500;
    const errs = error.errors && Array.isArray(error.errors) ? error.errors : [error.message || 'Error al obtener cuentas bancarias por mes'];
    return res.status(status).json({ errors: errs });
  }
};

module.exports = {
  getCuentaBancarias,
  getCuentaBancariaById,
  createCuentaBancaria,
  updateCuentaBancaria,
  deleteCuentaBancaria,
  getCuentaBancariasPorMes,
};
