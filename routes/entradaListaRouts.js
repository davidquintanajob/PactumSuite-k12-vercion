const express = require('express');
const router = express.Router();
const entradaListaController = require('../controllers/entradaListaController');
const authenticate = require('../helpers/authenticate');

/**
 * @swagger
 * tags:
 *   - name: EntradaLista
 *     description: Listas de entradas de inventario y sus entradas asociadas
 */

/**
 * @swagger
 * /EntradaLista/createEntradaLista:
 *   post:
 *     tags: [EntradaLista]
 *     summary: Crear una lista y sus entradas en una transacción
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [entradas]
 *             properties:
 *               id_entidad: { type: integer, nullable: true }
 *               nota: { type: string, nullable: true }
 *               entradas:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [id_producto, cantidadEntrada, fecha]
 *                   properties:
 *                     id_producto: { type: integer }
 *                     id_factura: { type: integer, nullable: true }
 *                     id_contrato: { type: integer, nullable: true }
 *                     cantidadEntrada: { type: number, minimum: 0.01 }
 *                     costo: { type: number, minimum: 0 }
 *                     costo_usd: { type: number, minimum: 0 }
 *                     nota: { type: string, nullable: true }
 *                     fecha: { type: string, format: date-time }
 *     responses:
 *       201: { description: Lista y entradas creadas }
 *       400: { description: Datos inválidos }
 */
router.post('/EntradaLista/createEntradaLista', authenticate('Administrador', 'Comercial'), entradaListaController.createEntradaLista);

/**
 * @swagger
 * /EntradaLista:
 *   get:
 *     tags: [EntradaLista]
 *     summary: Obtener todas las listas de entradas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Listas con su entidad y entradas asociadas }
 */
router.get('/EntradaLista', authenticate(), entradaListaController.getEntradaListas);

/**
 * @swagger
 * /EntradaLista/{id}:
 *   get:
 *     tags: [EntradaLista]
 *     summary: Obtener una lista de entradas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Lista encontrada }
 *       404: { description: Lista no encontrada }
 */
router.get('/EntradaLista/:id', authenticate(), entradaListaController.getEntradaListaById);

/**
 * @swagger
 * /EntradaLista/updateEntradaLista/{id}:
 *   put:
 *     tags: [EntradaLista]
 *     summary: Actualizar una lista y, opcionalmente, reemplazar sus entradas
 *     description: Los cambios de inventario y de entradas se aplican atómicamente.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_entidad: { type: integer, nullable: true }
 *               nota: { type: string, nullable: true }
 *               entradas: { type: array, items: { type: object } }
 *     responses:
 *       200: { description: Lista actualizada }
 *       400: { description: Datos inválidos }
 *       404: { description: Lista no encontrada }
 */
router.put('/EntradaLista/updateEntradaLista/:id', authenticate('Administrador', 'Comercial'), entradaListaController.updateEntradaLista);

/**
 * @swagger
 * /EntradaLista/deleteEntradaLista/{id}:
 *   delete:
 *     tags: [EntradaLista]
 *     summary: Eliminar una lista y sus entradas asociadas
 *     description: El inventario se revierte dentro de la misma transacción; si no hay existencia suficiente, no se elimina nada.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Lista eliminada }
 *       404: { description: Lista no encontrada }
 *       400: { description: No hay existencia suficiente para revertir las entradas }
 */
router.delete('/EntradaLista/deleteEntradaLista/:id', authenticate('Administrador', 'Comercial'), entradaListaController.deleteEntradaLista);

/**
 * @swagger
 * /EntradaLista/filter/{page}/{limit}:
 *   post:
 *     tags: [EntradaLista]
 *     summary: Filtrar listas de entradas con paginación
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: page
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *       - in: path
 *         name: limit
 *         required: true
 *         schema: { type: integer, minimum: 1, maximum: 1000 }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_entidad: { type: integer }
 *               id_producto: { type: integer }
 *               id_contrato: { type: integer }
 *               cantidadEntrada:
 *                 type: object
 *                 properties:
 *                   min: { type: number }
 *                   max: { type: number }
 *               costo:
 *                 type: object
 *                 properties:
 *                   min: { type: number }
 *                   max: { type: number }
 *               costo_usd:
 *                 type: object
 *                 properties:
 *                   min: { type: number }
 *                   max: { type: number }
 *               nota: { type: string, description: Buscar en la nota de las entradas asociadas }
 *               nota_lista: { type: string, description: Buscar en la nota de la lista }
 *               fecha_desde: { type: string, format: date }
 *               fecha_hasta: { type: string, format: date }
 *     responses:
 *       200: { description: Listas con entradas que coinciden con los filtros de entrada }
 */
router.post('/EntradaLista/filter/:page/:limit', authenticate(), entradaListaController.filterEntradaListas);

module.exports = router;
