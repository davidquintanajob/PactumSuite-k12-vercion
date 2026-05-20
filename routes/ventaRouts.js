const express = require('express');
const router = express.Router();
const ventaController = require('../controllers/ventaController');
const authenticate = require('../helpers/authenticate');
/**
 * @swagger
 * tags:
 *   - name: Venta
 *     description: Operaciones relacionadas con ventas
 */

/**
 * @swagger
 * /Venta/createVenta:
 *   post:
 *     tags: [Venta]
 *     summary: Crear una nueva venta
 *     description: |
 *       Crea una venta de producto o servicio. `id_usuario` es obligatorio.
 *       La venta debe incluir `id_producto` o `id_servicio` (no ambos).
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_usuario
 *             properties:
 *               costo_venta:
 *                 type: number
 *                 format: double
 *               precio_original_venta:
 *                 type: number
 *                 format: double
 *               precio_cobrado:
 *                 type: number
 *                 format: double
 *               cantidad:
 *                 type: number
 *                 format: double
 *               fecha_hora:
 *                 type: string
 *                 format: date-time
 *               id_producto:
 *                 type: integer
 *               id_servicio:
 *                 type: integer
 *               id_usuario:
 *                 type: integer
 *               id_cuentaBancaria:
 *                 type: integer
 *               cambioUSD_al_vender:
 *                 type: number
 *                 format: double
 *           example:
 *             costo_venta: 5.00
 *             precio_original_venta: 7.00
 *             precio_cobrado: 6.50
 *             cantidad: 2
 *             fecha_hora: "2026-01-20T12:00:00Z"
 *             id_producto: 1
 *             id_usuario: 1
 *             cambioUSD_al_vender: 450.12345
 *     responses:
 *       201:
 *         description: Venta creada exitosamente.
 *       400:
 *         description: Datos inválidos o negocio (ej. stock insuficiente).
 *       500:
 *         description: Error del servidor.
 */
router.post('/Venta/createVenta', authenticate(), ventaController.createVenta);

/**
 * @swagger
 * /Venta:
 *   get:
 *     tags: [Venta]
 *     summary: Obtener todas las ventas
 *     description: Devuelve una lista de ventas con relaciones (producto/servicio/usuario).
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de ventas obtenida correctamente.
 *       500:
 *         description: Error del servidor.
 */
router.get('/Venta', authenticate(), ventaController.getVentas);

/**
 * @swagger
 * /Venta/{id}:
 *   get:
 *     tags: [Venta]
 *     summary: Obtener una venta por ID
 *     description: Devuelve una venta específica por su id_venta.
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
 *         description: Venta encontrada.
 *       404:
 *         description: Venta no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.get('/Venta/:id', authenticate(), ventaController.getVentaById);
/**
 * @swagger
 * /Venta/{id}:
 *   put:
 *     tags: [Venta]
 *     summary: Actualizar una venta
 *     description: |
 *       Actualiza una venta. No se permite convertir una venta de producto a servicio y viceversa sin
 *       respetar la lógica de stock. `id_producto` y `id_servicio` no pueden coexistir.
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
 *               costo_venta:
 *                 type: number
 *                 format: double
 *               precio_original_venta:
 *                 type: number
 *                 format: double
 *               precio_cobrado:
 *                 type: number
 *                 format: double
 *               cantidad:
 *                 type: number
 *                 format: double
 *               fecha_hora:
 *                 type: string
 *                 format: date-time
 *               id_producto:
 *                 type: integer
 *               id_servicio:
 *                 type: integer
 *               id_usuario:
 *                 type: integer
 *               id_cuentaBancaria:
 *                 type: integer
 *               cambioUSD_al_vender:
 *                 type: number
 *                 format: double
 *     responses:
 *       200:
 *         description: Venta actualizada exitosamente.
 *       400:
 *         description: Datos inválidos o negocio (ej. stock insuficiente).
 *       404:
 *         description: Venta no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.put('/Venta/:id', authenticate(), ventaController.updateVenta);
/**
 * @swagger
 * /Venta/{id}:
 *   delete:
 *     tags: [Venta]
 *     summary: Eliminar una venta
 *     description: Elimina una venta; si la venta es de producto, la cantidad vendida se restaura en el stock dentro de una transacción.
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
 *         description: Venta eliminada correctamente.
 *       404:
 *         description: Venta no encontrada.
 *       500:
 *         description: Error del servidor.
 */
router.delete('/Venta/:id', authenticate(), ventaController.deleteVenta);

/**
 * @swagger
 * /Venta/filter/{page}/{limit}:
 *   post:
 *     tags: [Venta]
 *     summary: Filtrar ventas con paginación
 *     description: Filtra ventas por producto, servicio, usuario, nombre/código de producto, rango de fecha_hora y rango de precio_cobrado.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: page
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: limit
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_producto:
 *                 type: integer
 *               id_servicio:
 *                 type: integer
 *               id_usuario:
 *                 type: integer
 *               nombre_producto:
 *                 type: string
 *               codigo_producto:
 *                 type: string
 *               cuenta_bancaria:
 *                 type: string
 *               fecha_hora_min:
 *                 type: string
 *                 format: date-time
 *               fecha_hora_max:
 *                 type: string
 *                 format: date-time
 *               precio_cobrado_min:
 *                 type: number
 *               precio_cobrado_max:
 *                 type: number
 *     responses:
 *       200:
 *         description: Ventas filtradas.
 *       400:
 *         description: Parámetros inválidos.
 *       500:
 *         description: Error del servidor.
 */
router.post('/Venta/filter/:page/:limit', authenticate(), ventaController.filterVentas);

module.exports = router;
