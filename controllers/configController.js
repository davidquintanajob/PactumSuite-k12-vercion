const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

const CONFIG_PATH = path.join(process.cwd(), 'config.txt');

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

module.exports = {
  getConfig,
  setConfig,
  getExchangeRate,
};
