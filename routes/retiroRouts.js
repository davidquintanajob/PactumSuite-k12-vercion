const express = require("express");
const router = express.Router();
// Importar controlador de retiro
const retiroController = require("../controllers/retiroController");
const authenticate = require("../helpers/authenticate");

/**
 * @swagger
 * tags:
 *   - name: Retiro
 *     description: Operaciones relacionadas con retiros de usuarios
 */

/**
 * @swagger
 * /Retiro/createRetiro:
 *   post:
 *     tags: [Retiro]
 *     summary: Crear un nuevo retiro
 *     description: Crea un nuevo retiro asociado a un usuario.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cantidad_retirada_cup
 *               - cantidad_retirada_usd
 *               - cambio_moneda
 *               - motivo
 *               - fecha
 *               - id_usuario
 *             properties:
 *               cantidad_retirada_cup:
 *                 type: number
 *                 format: double
 *                 description: Cantidad retirada en CUP (no puede ser negativo)
 *                 example: 1500.50
 *               cantidad_retirada_usd:
 *                 type: number
 *                 format: double
 *                 description: Cantidad retirada en USD (no puede ser negativo)
 *                 example: 50.25
 *               cambio_moneda:
 *                 type: number
 *                 format: double
 *                 description: Tasa de cambio de moneda (debe ser > 0)
 *                 example: 29.85
 *               motivo:
 *                 type: string
 *                 description: Motivo del retiro
 *                 example: "Retiro para gastos personales"
 *               fecha:
 *                 type: string
 *                 format: date
 *                 description: Fecha del retiro (formato YYYY-MM-DD)
 *                 example: "2026-02-25"
 *               id_usuario:
 *                 type: integer
 *                 description: ID del usuario que realiza el retiro
 *                 example: 1
 *           example:
 *             cantidad_retirada_cup: 1500.50
 *             cantidad_retirada_usd: 50.25
 *             cambio_moneda: 29.85
 *             motivo: "Retiro para gastos personales"
 *             fecha: "2026-02-25"
 *             id_usuario: 1
 *     responses:
 *       201:
 *         description: Retiro creado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Retiro creado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id_retiro:
 *                       type: integer
 *                       example: 1
 *                     cantidad_retirada_cup:
 *                       type: number
 *                       example: 1500.50
 *                     cantidad_retirada_usd:
 *                       type: number
 *                       example: 50.25
 *                     cambio_moneda:
 *                       type: number
 *                       example: 29.85
 *                     motivo:
 *                       type: string
 *                       example: "Retiro para gastos personales"
 *                     fecha:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-02-25"
 *                     id_usuario:
 *                       type: integer
 *                       example: 1
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *       404:
 *         description: Usuario no encontrado.
 *       500:
 *         description: Error del servidor.
 */
router.post("/Retiro/createRetiro", authenticate("Administrador", "Comercial"), retiroController.createRetiro);

/**
 * @swagger
 * /Retiro:
 *   get:
 *     tags: [Retiro]
 *     summary: Obtener todos los retiros
 *     description: Devuelve una lista de todos los retiros registrados.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de retiros obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id_retiro:
 *                     type: integer
 *                     description: ID único del retiro
 *                   cantidad_retirada_cup:
 *                     type: number
 *                     format: double
 *                     description: Cantidad retirada en CUP
 *                   cantidad_retirada_usd:
 *                     type: number
 *                     format: double
 *                     description: Cantidad retirada en USD
 *                   cambio_moneda:
 *                     type: number
 *                     format: double
 *                     description: Tasa de cambio de moneda
 *                   motivo:
 *                     type: string
 *                     description: Motivo del retiro
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha del retiro
 *                   id_usuario:
 *                     type: integer
 *                     description: ID del usuario
 *                   usuario:
 *                     type: object
 *                     properties:
 *                       id_usuario:
 *                         type: integer
 *                       nombre:
 *                         type: string
 *                       nombre_usuario:
 *                         type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización
 *       500:
 *         description: Error del servidor.
 */
router.get("/Retiro", authenticate(), retiroController.getRetiros);

/**
 * @swagger
 * /Retiro/{id}:
 *   get:
 *     tags: [Retiro]
 *     summary: Obtener un retiro por ID
 *     description: Devuelve un retiro específico usando su ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del retiro a obtener.
 *         schema:
 *           type: integer
 *           format: int32
 *     responses:
 *       200:
 *         description: Retiro encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id_retiro:
 *                   type: integer
 *                   format: int32
 *                   description: ID del retiro.
 *                 cantidad_retirada_cup:
 *                   type: number
 *                   format: double
 *                   description: Cantidad retirada en CUP.
 *                 cantidad_retirada_usd:
 *                   type: number
 *                   format: double
 *                   description: Cantidad retirada en USD.
 *                 cambio_moneda:
 *                   type: number
 *                   format: double
 *                   description: Tasa de cambio de moneda.
 *                 motivo:
 *                   type: string
 *                   description: Motivo del retiro.
 *                 fecha:
 *                   type: string
 *                   format: date-time
 *                   description: Fecha del retiro.
 *                 id_usuario:
 *                   type: integer
 *                   description: ID del usuario.
 *                 usuario:
 *                   type: object
 *                   properties:
 *                     id_usuario:
 *                       type: integer
 *                     nombre:
 *                       type: string
 *                     nombre_usuario:
 *                       type: string
 *       404:
 *         description: Retiro no encontrado.
 *       500:
 *         description: Error del servidor.
 */
router.get("/Retiro/:id", authenticate(), retiroController.getRetiroById);

/**
 * @swagger
 * /Retiro/updateRetiro/{id}:
 *   put:
 *     tags: [Retiro]
 *     summary: Actualizar un retiro
 *     description: Actualiza la información de un retiro específico por ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del retiro a actualizar.
 *         schema:
 *           type: integer
 *           format: int32
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cantidad_retirada_cup:
 *                 type: number
 *                 format: double
 *                 description: Cantidad retirada en CUP (no puede ser negativo)
 *                 example: 2000.75
 *               cantidad_retirada_usd:
 *                 type: number
 *                 format: double
 *                 description: Cantidad retirada en USD (no puede ser negativo)
 *                 example: 67.00
 *               cambio_moneda:
 *                 type: number
 *                 format: double
 *                 description: Tasa de cambio de moneda (debe ser > 0)
 *                 example: 29.85
 *               motivo:
 *                 type: string
 *                 description: Motivo del retiro
 *                 example: "Retiro actualizado"
 *               fecha:
 *                 type: string
 *                 format: date
 *                 description: Fecha del retiro (formato YYYY-MM-DD)
 *                 example: "2026-02-25"
 *           example:
 *             cantidad_retirada_cup: 2000.75
 *             cantidad_retirada_usd: 67.00
 *             cambio_moneda: 29.85
 *             motivo: "Retiro actualizado"
 *             fecha: "2026-02-25"
 *     responses:
 *       200:
 *         description: Retiro actualizado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id_retiro:
 *                   type: integer
 *                   format: int32
 *                   description: ID del retiro actualizado.
 *                 cantidad_retirada_cup:
 *                   type: number
 *                   format: double
 *                 cantidad_retirada_usd:
 *                   type: number
 *                   format: double
 *                 cambio_moneda:
 *                   type: number
 *                   format: double
 *                 motivo:
 *                   type: string
 *                 fecha:
 *                   type: string
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *       404:
 *         description: Retiro no encontrado.
 *       500:
 *         description: Error del servidor.
 */
router.put("/Retiro/updateRetiro/:id", authenticate("Administrador", "Comercial"), retiroController.updateRetiro);

/**
 * @swagger
 * /Retiro/deleteRetiro/{id}:
 *   delete:
 *     tags: [Retiro]
 *     summary: Eliminar un retiro
 *     description: Elimina un retiro específico por ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del retiro a eliminar.
 *         schema:
 *           type: integer
 *           format: int32
 *     responses:
 *       200:
 *         description: Retiro eliminado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Retiro eliminado exitosamente"
 *                 retiro:
 *                   type: object
 *                   properties:
 *                     id_retiro:
 *                       type: integer
 *                       example: 1
 *                     cantidad_retirada_cup:
 *                       type: number
 *                       example: 1500.50
 *                     cantidad_retirada_usd:
 *                       type: number
 *                       example: 50.25
 *                     motivo:
 *                       type: string
 *                       example: "Retiro para gastos personales"
 *       404:
 *         description: Retiro no encontrado.
 *       500:
 *         description: Error del servidor.
 */
router.delete("/Retiro/deleteRetiro/:id", authenticate("Administrador", "Comercial"), retiroController.deleteRetiro);

/**
 * @swagger
 * /Retiro/filterRetiros/{page}/{limit}:
 *   post:
 *     tags: [Retiro]
 *     summary: Filtrar retiros por motivo y rango de fecha con paginación opcional
 *     description: Permite filtrar retiros por motivo y rango de fecha. Si page o limit es "null", devuelve todos los resultados sin paginación.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: page
 *         schema:
 *           type: string
 *         required: true
 *         description: Número de página (use "null" para obtener todos los resultados sin paginación)
 *       - in: path
 *         name: limit
 *         schema:
 *           type: string
 *         required: true
 *         description: Límite de registros por página (use "null" para obtener todos los resultados sin paginación)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               motivo:
 *                 type: string
 *                 description: Motivo del retiro para filtrar (búsqueda case-insensitive).
 *                 example: "gastos"
 *               fecha:
 *                 type: object
 *                 description: Rango de fechas para filtrar.
 *                 properties:
 *                   inicio:
 *                     type: string
 *                     format: date
 *                     description: Fecha de inicio del rango (formato YYYY-MM-DD)
 *                     example: "2026-02-01"
 *                   fin:
 *                     type: string
 *                     format: date
 *                     description: Fecha de fin del rango (formato YYYY-MM-DD)
 *                     example: "2026-02-28"
 *             example:
 *               motivo: "gastos"
 *               fecha:
 *                 inicio: "2026-02-01"
 *                 fin: "2026-02-28"
 *     responses:
 *       200:
 *         description: Retiros filtrados exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Retiros filtrados exitosamente"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id_retiro:
 *                         type: integer
 *                         format: int32
 *                         description: ID del retiro.
 *                       cantidad_retirada_cup:
 *                         type: number
 *                         format: double
 *                         description: Cantidad retirada en CUP.
 *                       cantidad_retirada_usd:
 *                         type: number
 *                         format: double
 *                         description: Cantidad retirada en USD.
 *                       cambio_moneda:
 *                         type: number
 *                         format: double
 *                         description: Tasa de cambio de moneda.
 *                       motivo:
 *                         type: string
 *                         description: Motivo del retiro.
 *                       fecha:
 *                         type: string
 *                         format: date-time
 *                         description: Fecha del retiro.
 *                       id_usuario:
 *                         type: integer
 *                         description: ID del usuario.
 *                       usuario:
 *                         type: object
 *                         properties:
 *                           id_usuario:
 *                             type: integer
 *                           nombre:
 *                             type: string
 *                           nombre_usuario:
 *                             type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 25
 *                       description: Total de retiros que coinciden con los filtros
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *                       description: Total de páginas disponibles
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                       description: Página actual
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                       description: Límite de registros por página
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                       description: Indica si hay página siguiente
 *                     hasPrevPage:
 *                       type: boolean
 *                       example: false
 *                       description: Indica si hay página anterior
 *       400:
 *         description: Datos de entrada inválidos o parámetros de paginación incorrectos.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["El número de página debe ser mayor a 0", "El límite debe estar entre 1 y 100"]
 *       500:
 *         description: Error del servidor.
 */
router.post("/Retiro/filterRetiros/:page/:limit", authenticate(), retiroController.filterRetiros);

module.exports = router;
