const express = require('express');
const router = express.Router();
const { getConfig, setConfig, getExchangeRate, updateJsonConfig, getJsonConfig } = require('../controllers/configController');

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

// ============================================
// NUEVOS ENDPOINTS PARA config.json
// ============================================

/**
 * @openapi
 * /config/json:
 *   get:
 *     tags:
 *       - Configuration
 *     summary: Obtener contenido de config.json
 *     description: |
 *       Devuelve el contenido del archivo `config.json` ubicado en la raíz del proyecto.
 *       Si el archivo no existe, se crea automáticamente con un objeto vacío `{}`.
 *     responses:
 *       200:
 *         description: Contenido del archivo config.json
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties: true
 *       500:
 *         description: Error al leer o parsear el archivo
 *     security: []
 */
router.get('/config/json', getJsonConfig);

/**
 * @openapi
 * /config/json:
 *   put:
 *     tags:
 *       - Configuration
 *     summary: Actualizar config.json
 *     description: |
 *       Reemplaza el contenido de `config.json` con el objeto JSON enviado en el body.
 *       El body debe ser un objeto JSON válido (o un string JSON). Si no lo es, se devuelve 400.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *           example:
 *             clave: valor
 *     responses:
 *       200:
 *         description: Archivo actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       400:
 *         description: Body inválido (no es JSON)
 *       500:
 *         description: Error al escribir el archivo
 *     security: []
 */
router.put('/config/json', updateJsonConfig);

module.exports = router;
