const express = require('express');
const router = express.Router();
const cuentaBancariaController = require('../controllers/cuentaBancariaController');
const authenticate = require('../helpers/authenticate');

/**
 * @swagger
 * tags:
 *   - name: CuentaBancaria
 *     description: Operaciones relacionadas con cuentas bancarias
 */

/**
 * @swagger
 * /CuentaBancaria:
 *   post:
 *     tags: [CuentaBancaria]
 *     summary: Crear una nueva cuenta bancaria
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cuenta
 *               - limite
 *               - prioridad
 *               - apodo
 *             properties:
 *               cuenta:
 *                 type: string
 *                 example: "123456789"
 *               limite:
 *                 type: number
 *                 format: double
 *                 example: 1000.50
 *               prioridad:
 *                 type: integer
 *                 example: 1
 *               apodo:
 *                 type: string
 *                 example: "Cuenta Principal"
 *     responses:
 *       201:
 *         description: Cuenta bancaria creada exitosamente.
 *       400:
 *         description: Datos inválidos.
 *       500:
 *         description: Error del servidor.
 */
router.post('/CuentaBancaria', authenticate('Administrador', 'Comercial'), cuentaBancariaController.createCuentaBancaria);

/**
 * @swagger
 * /CuentaBancaria:
 *   get:
 *     tags: [CuentaBancaria]
 *     summary: Obtener todas las cuentas bancarias
 *     description: Devuelve todas las cuentas bancarias ordenadas por prioridad descendente en la lista, mostrando primero la cuenta con mayor prioridad.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de cuentas bancarias ordenada por prioridad.
 *       500:
 *         description: Error del servidor.
 */
router.get('/CuentaBancaria', authenticate(), cuentaBancariaController.getCuentaBancarias);

/**
 * @swagger
 * /CuentaBancaria/ventasMes/{fecha}:
 *   get:
 *     tags: [CuentaBancaria]
 *     summary: Obtener cuentas bancarias con total de ventas del mes
 *     description: Devuelve todas las cuentas bancarias con la sumatoria de sus ventas asociadas para el mes de la fecha indicada.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fecha
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: '2026-05-15'
 *         description: Fecha usada para calcular el mes de filtrado.
 *     responses:
 *       200:
 *         description: Lista de cuentas bancarias con el total de ventas mensuales.
 *       400:
 *         description: Fecha inválida.
 *       500:
 *         description: Error del servidor.
 */
router.get('/CuentaBancaria/ventasMes/:fecha', authenticate(), cuentaBancariaController.getCuentaBancariasPorMes);

/**
 * @swagger
 * /CuentaBancaria/{id}:
 *   get:
 *     tags: [CuentaBancaria]
 *     summary: Obtener una cuenta bancaria por ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cuenta bancaria encontrada.
 *       404:
 *         description: Cuenta bancaria no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.get('/CuentaBancaria/:id', authenticate(), cuentaBancariaController.getCuentaBancariaById);

/**
 * @swagger
 * /CuentaBancaria/{id}:
 *   put:
 *     tags: [CuentaBancaria]
 *     summary: Actualizar una cuenta bancaria
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cuenta:
 *                 type: string
 *               limite:
 *                 type: number
 *                 format: double
 *               prioridad:
 *                 type: integer
 *               apodo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cuenta bancaria actualizada exitosamente.
 *       400:
 *         description: Datos inválidos.
 *       404:
 *         description: Cuenta bancaria no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.put('/CuentaBancaria/:id', authenticate('Administrador', 'Comercial'), cuentaBancariaController.updateCuentaBancaria);

/**
 * @swagger
 * /CuentaBancaria/{id}:
 *   delete:
 *     tags: [CuentaBancaria]
 *     summary: Eliminar una cuenta bancaria
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cuenta bancaria eliminada correctamente.
 *       404:
 *         description: Cuenta bancaria no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.delete('/CuentaBancaria/:id', authenticate('Administrador', 'Comercial'), cuentaBancariaController.deleteCuentaBancaria);

module.exports = router;
