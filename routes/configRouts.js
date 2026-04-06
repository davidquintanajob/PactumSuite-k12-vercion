const express = require('express');
const router = express.Router();
const { getConfig, setConfig, getExchangeRate } = require('../controllers/configController');

/**
 * @openapi
 * tags:
 *   - name: Configuration
 *     description: Endpoints to leer y actualizar el archivo config.txt
 */

/**
 * @openapi
 * /config:
 *   get:
 *     tags:
 *       - Configuration
 *     summary: Obtener contenido de config.txt
 *     description: Lee el archivo config.txt y devuelve su contenido (JSON). Si el archivo no es JSON válido devuelve el contenido raw.
 *     responses:
 *       '200':
 *         description: Contenido del archivo de configuración
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       '500':
 *         description: Error al leer archivo
 *     security: []
 */
router.get('/config', getConfig);

/**
 * @openapi
 * /exchange-rate:
 *   get:
 *     tags:
 *       - Configuration
 *     summary: Obtener tasa USD y EUR desde el mercado informal (eltoque)
 *     description: Intenta leer y parsear la página remota para devolver las tasas USD (rate) y EUR (eur). Devuelve 502 si no se puede parsear.
 *     responses:
 *       '200':
 *         description: Tasas obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rate:
 *                   type: number
 *                 eur:
 *                   type: number
 *       '502':
 *         description: No se pudo parsear la página remota
 *       '500':
 *         description: Error al obtener la página remota
 *     security: []
 */
router.get('/exchange-rate', getExchangeRate);
// También exponer bajo /api/exchange-rate para compatibilidad con frontend que usa /api prefix
router.get('/exchange-rate', getExchangeRate);

/**
 * @openapi
 * /config:
 *   post:
 *     tags:
 *       - Configuration
 *     summary: Sobrescribir config.txt
 *     description: Sobrescribe el archivo `config.txt` con el contenido JSON enviado en el body.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       '200':
 *         description: Archivo actualizado correctamente
 *       '400':
 *         description: Body inválido
 *       '500':
 *         description: Error al escribir archivo
 *     security: []
 */
router.post('/config', setConfig);

module.exports = router;
