const express = require('express');
const router = express.Router();
const listaVentaController = require('../controllers/listaVentaController');
const authenticate = require('../helpers/authenticate');

/**
 * @swagger
 * tags:
 *   - name: ListaVenta
 *     description: CRUD de listas de venta
 */

/**
 * @swagger
 * /ListaVenta:
 *   post:
 *     tags: [ListaVenta]
 *     summary: Crear una nueva lista de venta
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nota:
 *                 type: string
 *                 description: Nota opcional de la lista
 *           example:
 *             nota: "Notas de la lista"
 *     responses:
 *       201:
 *         description: Lista creada
 */
router.post('/ListaVenta', authenticate(), listaVentaController.createListaVenta);

/**
 * @swagger
 * /ListaVenta/createWithVentas:
 *   post:
 *     tags: [ListaVenta]
 *     summary: Crear una lista de venta y varias ventas en una única transacción
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nota:
 *                 type: string
 *               ventas:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id_producto:
 *                       type: integer
 *                     id_servicio:
 *                       type: integer
 *                     id_usuario:
 *                       type: integer
 *                     cantidad:
 *                       type: number
 *                     costo_venta:
 *                       type: number
 *                     precio_original_venta:
 *                       type: number
 *                     precio_cobrado:
 *                       type: number
 *                     cambioUSD_al_vender:
 *                       type: number
 *                       format: double
 *           example:
 *             nota: "Lista con varias ventas"
 *             ventas:
 *               - id_producto: 1
 *                 id_usuario: 1
 *                 cantidad: 2
 *                 costo_venta: 10.00
 *                 precio_original_venta: 15.00
 *                 precio_cobrado: 14.00
 *                 cambioUSD_al_vender: 25.5
 *               - id_servicio: 1
 *                 id_usuario: 1
 *                 cantidad: 1
 *                 costo_venta: 5.00
 *                 precio_original_venta: 8.00
 *                 precio_cobrado: 8.00
 *                 cambioUSD_al_vender: 25.5
 *     responses:
 *       201:
 *         description: Lista y ventas creadas
 */
router.post('/ListaVenta/createWithVentas', authenticate("Administrador", "Comercial","Vendedor"), listaVentaController.createListaWithVentas);

/**
 * @swagger
 * /ListaVenta/filter/{page}/{limit}:
 *   post:
 *     tags: [ListaVenta]
 *     summary: Filtrar listas de venta con paginación (incluye filtros sobre ventas)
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
 *               id_lista_venta:
 *                 type: integer
 *               nota:
 *                 type: string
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
 *           example:
 *             nota: "nota"
 *             id_producto: 1
 *             fecha_hora_min: "2026-01-01T00:00:00Z"
 *             fecha_hora_max: "2026-12-31T23:59:59Z"
 *     responses:
 *       200:
 *         description: Resultados paginados de ListaVenta
 */
router.post('/ListaVenta/filter/:page/:limit', authenticate(), listaVentaController.filterListaVentas);

/**
 * @swagger
 * /ListaVenta:
 *   get:
 *     tags: [ListaVenta]
 *     summary: Obtener todas las listas de venta
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Listado de listas
 */
router.get('/ListaVenta', authenticate(), listaVentaController.getListaVentas);

/**
 * @swagger
 * /ListaVenta/{id}:
 *   get:
 *     tags: [ListaVenta]
 *     summary: Obtener una lista por ID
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
 *         description: Lista encontrada
 *       404:
 *         description: No encontrada
 */
router.get('/ListaVenta/:id', authenticate(), listaVentaController.getListaVentaById);

/**
 * @swagger
 * /ListaVenta/{id}:
 *   put:
 *     tags: [ListaVenta]
 *     summary: Actualizar una lista
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               nota:
 *                 type: string
 *                 description: Nueva nota de la lista
 *           example:
 *             nota: "Nota actualizada"
 *     responses:
 *       200:
 *         description: Lista actualizada
 */
router.put('/ListaVenta/:id', authenticate("Administrador", "Comercial","Vendedor"), listaVentaController.updateListaVenta);

/**
 * @swagger
 * /ListaVenta/{id}:
 *   delete:
 *     tags: [ListaVenta]
 *     summary: Eliminar una lista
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
 *         description: Lista eliminada
 */
router.delete('/ListaVenta/:id', authenticate("Administrador", "Comercial","Vendedor"), listaVentaController.deleteListaVenta);

module.exports = router;
