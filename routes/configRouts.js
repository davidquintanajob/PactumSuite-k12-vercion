const express = require('express');
const router = express.Router();
const authenticate = require('../helpers/authenticate');
const {
  getConfig,
  setConfig,
  getExchangeRate,
  generateInvoiceTemplate,
  updateJsonConfig,
  getJsonConfig,
  updateUserSignature,
  getUserSignatures,
} = require('../controllers/configController');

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
 * /config/generate-invoice-template:
 *   post:
 *     tags:
 *       - Configuration
 *     summary: Generar una plantilla HTML de factura con IA
 *     description: Envía los mensajes del usuario al servicio de IA configurado en el backend y devuelve su respuesta.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - messages
 *             properties:
 *               messages:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - role
 *                     - content
 *                   properties:
 *                     role:
 *                       type: string
 *                       enum: [user]
 *                     content:
 *                       description: Texto o contenido multimodal (texto e imágenes).
 *     responses:
 *       200:
 *         description: Respuesta del proveedor de IA, incluyendo la plantilla generada.
 *       400:
 *         description: Falta una lista de mensajes válida.
 *       429:
 *         description: El proveedor alcanzó su límite de solicitudes.
 *       502:
 *         description: Error del proveedor de IA.
 *       500:
 *         description: Falta configuración del servicio de IA en el backend.
 */
router.post('/config/generate-invoice-template', authenticate(), generateInvoiceTemplate);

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

/**
 * @openapi
 * /config/firmas:
 *   put:
 *     tags:
 *       - Configuration
 *     summary: Crear o reemplazar la firma de un usuario
 *     description: Guarda una imagen base64 dentro de `fotoProducto/firmas fotos` y reemplaza la firma anterior del mismo usuario.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_usuario
 *               - imagen
 *             properties:
 *               id_usuario:
 *                 type: integer
 *               imagen:
 *                 type: string
 *                 description: Data URI base64 PNG, JPEG, WEBP o GIF.
 *     responses:
 *       200:
 *         description: Firma actualizada correctamente
 *       400:
 *         description: id_usuario o imagen inválidos
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error al guardar la firma
 *     security: []
 */
router.put('/config/firmas', updateUserSignature);

/**
 * @openapi
 * /config/firmas:
 *   get:
 *     tags:
 *       - Configuration
 *     summary: Obtener las rutas de las firmas guardadas
 *     description: Devuelve las URLs públicas de las firmas; opcionalmente filtra por id_usuario.
 *     parameters:
 *       - in: query
 *         name: id_usuario
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filtra la firma de un usuario específico.
 *     responses:
 *       200:
 *         description: Lista de firmas con su usuario y URL pública
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 firmas:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id_usuario:
 *                         type: integer
 *                       url:
 *                         type: string
 *       400:
 *         description: id_usuario inválido
 *       500:
 *         description: Error al leer las firmas
 *     security: []
 */
router.get('/config/firmas', getUserSignatures);

module.exports = router;
