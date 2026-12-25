/* global process */
const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const crypto = require('crypto');
const Usuario = require('../models/usuario');

const CONFIG_PATH = path.join(process.cwd(), 'config.txt');
// Al inicio, junto a las otras constantes
const CONFIG_JSON_PATH = path.join(process.cwd(), 'config.json');
const FIRMAS_DIR = path.join(process.cwd(), 'fotoProducto', 'firmas fotos');
const INVOICE_TEMPLATE_SYSTEM_PROMPT = `Genera una plantilla HTML reutilizable de factura, fiel al diseño de las imágenes de referencia y alterándolo lo mínimo necesario. Devuelve únicamente HTML semántico completo con CSS incluido.

No inventes datos y no uses valores reales. Usa solo estos placeholders exactos:
Comprador/cliente (datos_facturacion de config.json): {{cliente.nombre}}, {{cliente.nie}}, {{cliente.cuenta_bancaria}}, {{cliente.direccion}}, {{cliente.telefono}}.
Vendedor/entidad: {{entidad.id_entidad}}, {{entidad.nombre}}, {{entidad.direccion}}, {{entidad.telefono}}, {{entidad.email}}, {{entidad.organismo}}, {{entidad.consecutivo}}, {{entidad.tipo_entidad}}, {{entidad.codigo_reo}}, {{entidad.codigo_nit}}, {{entidad.cuenta_bancaria}}.
Persona que genera: {{generador.id_usuario}}, {{generador.nombre}}, {{generador.nombre_usuario}}, {{generador.cargo}}, {{generador.rol}}.
Factura/lista: {{factura.numero}}, {{factura.fecha}}, {{factura.nota}}, {{factura.concepto}}, {{factura.cantidad_entradas}}, {{factura.subtotal}}, {{factura.subtotal_usd}}, {{factura.impuestos}}, {{factura.total}}, {{factura.total_usd}}, {{factura.moneda}}.

En la factura, presenta los datos de cliente como comprador/receptor y los datos de entidad como vendedor/emisor; nunca intercambies estos roles. Usa los placeholders de cliente para los datos configurados en datos_facturacion y los placeholders de entidad para los datos recibidos de la entidad seleccionada.
Las líneas de productos deben renderizarse como filas separadas usando exactamente este formato de bloque, con la apertura antes de <tr> y el cierre después de </tr>:
{{#each factura.entradas}}<tr><td>{{producto}}</td><td>{{codigo}}</td><td>{{unidad}}</td><td>{{cantidad}}</td><td>{{costo_unitario}}</td><td>{{costo_usd_unitario}}</td><td>{{subtotal}}</td><td>{{subtotal_usd}}</td><td>{{nota}}</td><td>{{fecha}}</td></tr>{{/each}}
No coloques el bloque dentro de una única fila. Incluye todos los campos de línea que tengan sentido para el diseño e incluye todos los productos. Si el usuario proporciona un HTML anterior, consérvalo y modifica solo lo necesario. Conserva las URLs de imágenes, firmas y logos recibidas, sin inventar ni sustituir ninguna.`;

async function getConfig(req, res) {
  try {
    const raw = await fs.readFile(CONFIG_PATH, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.log(err);
      return res.status(200).json({ raw: raw });
    }
    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo leer el archivo de configuración.', details: error.message });
  }
}

async function setConfig(req, res) {
  try {
    const body = req.body;
    // Escribir como JSON formateado
    const content = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
    await fs.writeFile(CONFIG_PATH, content, 'utf8');
    return res.status(200).json({ message: 'Archivo de configuración actualizado correctamente.' });
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo escribir el archivo de configuración.', details: error.message });
  }
}

function parsePriceFromHtml(html, currency) {
  try {
    if (currency === 'usd') {
      // Buscar la tabla con el flag de US y capturar el valor en CUP
      // Patrón: flag-icon-US seguido del valor en CUP dentro de un <td>
      const pattern = /flag-icon-US\s*[^<]*<\/span>[^<]*<\/td>\s*<td[^>]*>\s*<span[^>]*>([0-9]+\.[0-9]+)\s*CUP<\/span>/;
      const match = pattern.exec(html);
      if (match && match[1]) {
        const n = parseFloat(match[1]);
        return Number.isFinite(n) ? n : null;
      }
    } else if (currency === 'eur') {
      // Buscar el valor en EUR dentro de la tabla
      // Patrón: capturar número antes de EUR
      const pattern = /([0-9]+\.[0-9]+)\s*EUR<\/span>/;
      const match = pattern.exec(html);
      if (match && match[1]) {
        const n = parseFloat(match[1]);
        return Number.isFinite(n) ? n : null;
      }
    }
    
    return null;
  } catch (err) {
    console.log(err);
    return null;
  }
}

async function getExchangeRate(req, res) {
  const remoteUrl = 'https://eltoque.com/precio-del-dolar-en-el-mercado-informal-en-cuba-hoy';
  try {
    const r = await axios.get(remoteUrl, { timeout: 8000, headers: { 'User-Agent': 'node/axios' } });
    const html = r.data || '';
    const eur = parsePriceFromHtml(html, 'eur');
    const usd = parsePriceFromHtml(html, 'usd');
    const result = {};
    if (usd != null) result.rate = usd;
    if (eur != null) result.eur = eur;
    // If neither found, return 502 to indicate upstream failure
    if (Object.keys(result).length === 0) {
      return res.status(502).json({ error: 'No se pudo parsear la página remota para obtener tasas.' });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Error al obtener la tasa desde el origen remoto.', details: error.message });
  }
}

async function generateInvoiceTemplate(req, res) {
  const apiKey = process.env.OPENAI_API_KEY;
  const apiUrl = process.env.OPENAI_API_URL || 'https://apigateway.avangenio.net/chat/completions';
  const messages = req.body?.messages;

  if (!apiKey) {
    return res.status(500).json({ error: 'OPENAI_API_KEY no está configurado en el backend.' });
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Se requiere una lista de mensajes para generar la plantilla.' });
  }

  const userMessages = messages.filter((message) =>
    message &&
    typeof message === 'object' &&
    message.role === 'user' &&
    (typeof message.content === 'string' || Array.isArray(message.content))
  );
  if (userMessages.length === 0) {
    return res.status(400).json({ error: 'Se requiere un mensaje de usuario para generar la plantilla.' });
  }

  const authorization = apiKey.startsWith('Bearer ') ? apiKey : `Bearer ${apiKey}`;

  try {
    const response = await axios.post(apiUrl, {
      model: 'radiance',
      messages: [
        { role: 'system', content: INVOICE_TEMPLATE_SYSTEM_PROMPT },
        ...userMessages
      ]
    }, {
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json'
      },
      timeout: 120000
    });

    return res.status(200).json(response.data);
  } catch (error) {
    const upstreamStatus = error.response?.status;
    const retryAfterHeader = error.response?.headers?.['retry-after'];
    const retryAfter = retryAfterHeader ? String(retryAfterHeader) : undefined;
    const providerError = error.response?.data?.error;
    const upstreamMessage = typeof providerError === 'string'
      ? providerError
      : providerError?.message || error.response?.data?.message || error.message || 'Error desconocido del servicio de IA';
    const tokenValue = apiKey.replace(/^Bearer\s+/i, '');
    const safeMessage = String(upstreamMessage)
      .split(apiKey).join('[redacted]')
      .split(tokenValue).join('[redacted]')
      .slice(0, 500);

    console.error('Error al generar la plantilla de factura con IA:', {
      upstreamStatus,
      upstreamMessage: safeMessage
    });
    if (upstreamStatus === 429 && retryAfter) {
      res.set('Retry-After', retryAfter);
    }

    return res.status(upstreamStatus === 429 ? 429 : 502).json({
      error: upstreamStatus === 429
        ? 'Se alcanzó el límite de solicitudes del servicio de IA.'
        : 'El servicio de IA no pudo generar la plantilla.',
      data: {
        upstreamStatus,
        upstreamMessage: safeMessage,
        retryAfter
      }
    });
  }
}

// Función para leer/crear y devolver el contenido de config.json
async function getJsonConfig(req, res) {
  try {
    let raw;
    try {
      raw = await fs.readFile(CONFIG_JSON_PATH, 'utf8');
    } catch (err) {
      // Si el archivo no existe, se crea con un objeto vacío
      if (err.code === 'ENOENT') {
        const defaultContent = JSON.stringify({}, null, 2);
        await fs.writeFile(CONFIG_JSON_PATH, defaultContent, 'utf8');
        return res.status(200).json({});
      }
      throw err; // Otro error se propaga
    }

    // Intentar parsear el contenido
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (parseErr) {
      return res.status(500).json({
        error: 'El archivo config.json no contiene un JSON válido.',
        details: parseErr.message,
      });
    }
    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({
      error: 'No se pudo leer el archivo config.json.',
      details: error.message,
    });
  }
}

// Función para actualizar config.json (PUT)
async function updateJsonConfig(req, res) {
  try {
    const body = req.body;

    // Validar que el body sea un objeto o un string parseable a JSON
    let jsonContent;
    if (typeof body === 'string') {
      try {
        jsonContent = JSON.parse(body);
      } catch (e) {
        return res.status(400).json({
          error: 'El body debe ser un JSON válido (objeto o array).',
        });
      }
    } else if (typeof body === 'object' && body !== null) {
      jsonContent = body;
    } else {
      return res.status(400).json({
        error: 'El body debe ser un objeto JSON o un string JSON válido.',
      });
    }

    // Escribir el archivo con formato legible
    const content = JSON.stringify(jsonContent, null, 2);
    await fs.writeFile(CONFIG_JSON_PATH, content, 'utf8');

    return res.status(200).json({
      message: 'config.json actualizado correctamente.',
      data: jsonContent,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'No se pudo escribir el archivo config.json.',
      details: error.message,
    });
  }
}

async function updateUserSignature(req, res) {
  const { id_usuario, imagen } = req.body || {};
  const userId = Number(id_usuario);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'id_usuario debe ser un entero positivo.' });
  }
  if (typeof imagen !== 'string') {
    return res.status(400).json({ error: 'El campo imagen debe contener una imagen en base64.' });
  }

  const match = /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(imagen);
  if (!match) {
    return res.status(400).json({
      error: 'Formato de imagen inválido. Use una data URI base64 PNG, JPEG, WEBP o GIF.',
    });
  }

  const base64Data = match[2];
  const imageBuffer = Buffer.from(base64Data, 'base64');
  if (
    imageBuffer.length === 0 ||
    imageBuffer.toString('base64').replace(/=+$/, '') !== base64Data.replace(/=+$/, '')
  ) {
    return res.status(400).json({ error: 'El contenido de imagen base64 no es válido.' });
  }

  const extension = match[1] === 'jpeg' ? 'jpg' : match[1];

  try {
    const usuario = await Usuario.findOne({ where: { id_usuario: userId } });
    if (!usuario) {
      return res.status(404).json({ error: 'El usuario especificado no existe.' });
    }

    await fs.mkdir(FIRMAS_DIR, { recursive: true });
    const filename = `firma_usuario_${userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${extension}`;
    const savedFilePath = path.join(FIRMAS_DIR, filename);
    await fs.writeFile(savedFilePath, imageBuffer, { flag: 'wx' });

    const previousSignatures = (await fs.readdir(FIRMAS_DIR)).filter(
      (file) =>
        file !== filename &&
        file.startsWith(`firma_usuario_${userId}_`) &&
        /\.(png|jpe?g|webp|gif)$/i.test(file)
    );
    await Promise.all(
      previousSignatures.map((file) => fs.unlink(path.join(FIRMAS_DIR, file)))
    );

    return res.status(200).json({
      message: 'Firma actualizada correctamente.',
      id_usuario: userId,
      imagen: `/fotoProducto/firmas%20fotos/${filename}`,
    });
  } catch (error) {
    console.error('Error al actualizar la firma del usuario:', error);
    return res.status(500).json({ error: 'No se pudo actualizar la firma del usuario.' });
  }
}

async function getUserSignatures(req, res) {
  const requestedUserId = req.query.id_usuario;
  let userIdFilter;

  if (requestedUserId !== undefined) {
    userIdFilter = Number(requestedUserId);
    if (!Number.isSafeInteger(userIdFilter) || userIdFilter <= 0) {
      return res.status(400).json({ error: 'id_usuario debe ser un entero positivo.' });
    }
  }

  try {
    let files;
    try {
      files = await fs.readdir(FIRMAS_DIR, { withFileTypes: true });
    } catch (error) {
      if (error.code === 'ENOENT') {
        return res.status(200).json({ firmas: [] });
      }
      throw error;
    }

    const firmas = files
      .filter((file) => file.isFile())
      .map((file) => {
        const match = /^firma_usuario_(\d+)_.*\.(png|jpe?g|webp|gif)$/i.exec(file.name);
        if (!match) return null;

        const idUsuario = Number(match[1]);
        if (userIdFilter !== undefined && idUsuario !== userIdFilter) return null;

        return {
          id_usuario: idUsuario,
          url: `/fotoProducto/firmas%20fotos/${encodeURIComponent(file.name)}`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.id_usuario - b.id_usuario);

    return res.status(200).json({ firmas });
  } catch (error) {
    console.error('Error al obtener las firmas de usuarios:', error);
    return res.status(500).json({ error: 'No se pudieron obtener las firmas de usuarios.' });
  }
}

// Exportar las nuevas funciones junto con las existentes
module.exports = {
  getConfig,
  setConfig,
  getExchangeRate,
  generateInvoiceTemplate,
  getJsonConfig,      // <-- nuevo
  updateJsonConfig,   // <-- nuevo
  updateUserSignature,
  getUserSignatures,
};