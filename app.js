/* global process */
const express = require("express");
const cors = require('cors');
const logger = require("./helpers/logger.js");
const sequelize = require("./helpers/database.js");
const path = require('path');
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
require('dotenv').config();
const jwt = require("jsonwebtoken");
//const { SecureLicenseManager } = require("./helpers/SecureLicenseManager");

const app = express();

// Middlewares
// Aumentar límite de payload para aceptar imágenes en base64 (hasta 15MB)
app.use(express.json({ limit: '15mb' }));
app.use(cors({
  origin: process.env.CORS_OPTIONS || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Servir archivos estáticos de fotos de productos
app.use('/fotoProducto', express.static(path.join(process.cwd(), 'fotoProducto')));
app.use('/fotoProductoGalery', express.static(path.join(process.cwd(), 'fotoProductoGalery')));
/*
// Middleware: Verificar licencia en cada petición y bloquear si está expirada
app.use((req, res, next) => {
  try {
    const lic = SecureLicenseManager.checkLicense();
    if (!lic || !lic.isValid) {
      const msg = 'Licencia expirada. Acceso denegado.';
      logger.error({ message: msg, license: lic });
      console.error(new Date().toISOString(), msg);
      return res.status(403).json({ error: 'Licencia expirada. El servicio está deshabilitado.' });
    }
    // Mostrar días restantes en cada petición (puedes comentar esta línea si resulta muy verbosa)
    console.log(`Licencia válida - Días restantes: ${lic.remainingDays}`);
    req.license = lic;
  }
  catch (err) {
    console.error('Error al verificar licencia:', err);
    return res.status(500).json({ error: 'Error interno al verificar la licencia.' });
  }
  next();
});
*/
// Logger de solicitudes mejorado
app.use((req, res, next) => {
  const startTime = Date.now();
  const userInfo = extractUserInfo(req); // ¡Cambiado a la nueva función!
  
  const isLoginEndpoint = (req.originalUrl || req.url).includes('/Usuario/login');
  
  // Interceptamos la respuesta para capturar el status code
  const originalSend = res.send;
  res.send = function(body) {
    const responseTime = Date.now() - startTime;
    
    const logData = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      user: userInfo,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent')
    };
    
    // Log para endpoint de login
    if (isLoginEndpoint) {
      logger.info({
        message: `🔐 LOGIN: ${req.method} ${req.url}`,
        ...logData,
        logType: 'LOGIN'
      });
    } else {
      // Log normal para otros endpoints
      logger.info({
        message: `Solicitud recibida: ${req.method} ${req.url}`,
        ...logData,
        logType: 'NORMAL'
      });
    }
    
    // Log simplificado en consola
    const userDisplay = userInfo.nombre_usuario || 'No autenticado';
    const logLevel = isLoginEndpoint ? 'LOGIN' : 'INFO';
    console.log(`${new Date().toISOString()} - ${res.statusCode} - ${req.method} ${req.url} - User: ${userDisplay} - Level: ${logLevel}`);
    
    return originalSend.call(this, body);
  };
  
  next();
});
// Función para extraer información del usuario según el tipo de endpoint
function extractUserInfo(req) {
  const isLoginEndpoint = (req.originalUrl || req.url).includes('/Usuario/login');
  
  // Para endpoints de login, extraer información del body
  if (isLoginEndpoint && req.method === 'POST') {
    return extractUserInfoFromBody(req);
  }
  
  // Para otros endpoints, extraer información del token
  return extractUserInfoFromToken(req);
}
// Función para extraer información del body en login
function extractUserInfoFromBody(req) {
  try {
    const { nombre_usuario, contrasenna } = req.body || {};
    
    return {
      userId: null,
      nombre_usuario: nombre_usuario || 'No proporcionado',
      rol: null,
      contrasenna: contrasenna ? '*'.repeat(contrasenna.length) : 'No proporcionada',
      source: 'body'
    };
    
  } catch (error) {
    return {
      userId: null,
      nombre_usuario: null,
      rol: null,
      contrasenna: null,
      error: error,
      source: 'body'
    };
  }
}
// Función original para extraer información del token (sin cambios)
function extractUserInfoFromToken(req) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { 
        userId: null, 
        nombre_usuario: null, 
        rol: null, 
        error: 'No token provided',
        source: 'token'
      };
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    return {
      userId: decoded.userId,
      nombre_usuario: decoded.nombre_usuario,
      rol: decoded.rol,
      tokenValid: true,
      source: 'token'
    };
    
  } catch (error) {
    return {
      userId: null,
      nombre_usuario: null,
      rol: null,
      error: 'Invalid token',
      tokenError: error.message,
      source: 'token'
    };
  }
}

// Configuración de Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API de Gestión de Contratos y Ofertas",
      version: "1.0.0",
      description: "Documentación de la API para gestionar contratos, ofertas y entidades",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {},
    },
    security: [{
      bearerAuth: []
    }],
  },
  apis: ["./routes/*.js"],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs, {
  swaggerOptions: {
    docExpansion: 'none', // Colapsar secciones por defecto
    defaultModelsExpandDepth: -1, // No expandir la sección Models
    defaultModelExpandDepth: -1,  // No expandir modelos individuales
    tagsSorter: 'alpha',
    operationsSorter: 'alpha',
    persistAuthorization: true
  }
}));

// Importar rutas
const usuarioRoutes = require("./routes/usuarioRouts");
const tipoContratoRoutes = require("./routes/tipoContratoRouts");
const entidadRoutes = require("./routes/entidadRouts");
const contratoRoutes = require("./routes/contratoRouts");
const ofertaRoutes = require("./routes/ofertaRouts");
const ofertaDescripcionRoutes = require("./routes/ofertaDescripcionRouts");
const trabajadorAutorizadoRoutes = require("./routes/trabajadorAutorizadoRouts");
const contratoTrabajadorRoutes = require("./routes/contratoTrabajadorRouts");
const productoRoutes = require("./routes/productoRouts");
const servicioRoutes = require("./routes/servicioRouts");
const facturaRoutes = require("./routes/facturaRouts");
const facturaProductoRoutes = require("./routes/facturaProductoRouts");
const entradaRoutes = require("./routes/entradaRouts");
const entradaListaRoutes = require("./routes/entradaListaRouts");
const salidaRoutes = require("./routes/salidaRouts");
const ventaRoutes = require("./routes/ventaRouts");
const listaVentaRoutes = require("./routes/listaVentaRouts");
const cuentaBancariaRoutes = require("./routes/cuentaBancariaRouts");
const retiroRoutes = require("./routes/retiroRouts");
const configRoutes = require("./routes/configRouts");

// Montar rutas
app.use("/", usuarioRoutes);
app.use("/", tipoContratoRoutes);
app.use("/", entidadRoutes);
app.use("/", contratoRoutes);
app.use("/", ofertaRoutes);
app.use("/", ofertaDescripcionRoutes);
app.use("/", trabajadorAutorizadoRoutes);
app.use("/", contratoTrabajadorRoutes);
app.use("/", productoRoutes);
app.use("/", servicioRoutes);
app.use("/", facturaRoutes);
app.use("/", facturaProductoRoutes);
app.use("/", entradaRoutes);
app.use("/", entradaListaRoutes);
app.use("/", salidaRoutes);
app.use("/", ventaRoutes);
app.use("/", listaVentaRoutes);
app.use("/", cuentaBancariaRoutes);
app.use("/", retiroRoutes);
app.use("/", configRoutes);

// Importar modelos en ORDEN CORRECTO (modelos base primero)
const TipoContrato = require("./models/tipo_contrato.js");
const Entidad = require("./models/entidad.js");
const Usuario = require("./models/usuario.js");

// Luego modelos que dependen de los anteriores
const Contrato = require("./models/contrato.js");
const Oferta = require("./models/oferta.js");
const OfertaDescripcion = require("./models/oferta_descripcion.js");
const TrabajadorAutorizado = require("./models/trabajador_autorizado.js");
const ContratoTrabajador = require("./models/contrato_trabajador.js");
const Factura = require("./models/factura.js");
const Servicio = require("./models/servicio.js");
const Producto = require("./models/producto.js");
const FacturaProducto = require("./models/factura_producto.js");
const Entrada = require("./models/entrada.js");
const Salida = require("./models/salida.js");
const Venta = require("./models/venta.js");
const Retiro = require("./models/retiro.js");
const ListaVenta = require("./models/lista_venta.js");
const EntradaLista = require("./models/entrada_lista.js");
const FacturaAuxiliar = require("./models/factura_auxiliar.js");
const CuentaBancaria = require("./models/cuenta_bancaria.js");
const Galeria = require("./models/galeria.js");

// Verificación de modelos cargados (DEBUG)
console.log("Modelos registrados en Sequelize:", Object.keys(sequelize.models));

// Configurar relaciones después de cargar todos los modelos
function setupRelations() {
  try {
    // Asegurarnos de que todos los modelos estén disponibles
    const models = {
      TipoContrato,
      Entidad,
      Usuario,
      Contrato,
      Oferta,
      OfertaDescripcion,
      TrabajadorAutorizado,
      ContratoTrabajador,
      Factura,
      Servicio,
      Producto,
      ListaVenta,
      EntradaLista,
      FacturaAuxiliar,
      CuentaBancaria,
      FacturaProducto,
      Entrada,
      Salida,
      Retiro,
      Venta,
      Galeria,
    };
    
    // 1. Modelos sin dependencias externas
    TipoContrato.associate(models);
    Producto.associate(models);
    
    // 2. Modelos que solo dependen de los básicos
    Entidad.associate(models);
    Retiro.associate(models);
    Usuario.associate(models);
    
    // 3. Modelos con dependencias más complejas
    Contrato.associate(models);
    Oferta.associate(models);
    OfertaDescripcion.associate(models);
    Factura.associate(models);
    Servicio.associate(models);
    ListaVenta.associate(models);
    EntradaLista.associate(models);
    FacturaAuxiliar.associate(models);
    CuentaBancaria.associate(models);
    Venta.associate(models);
    Entrada.associate(models);
    Salida.associate(models);
    Galeria.associate(models);
    
    // 4. Modelos de unión/intermediarios
    TrabajadorAutorizado.associate(models);
    ContratoTrabajador.associate(models);
    FacturaProducto.associate(models);
    
  } catch (error) {
    console.error("❌ Error al establecer relaciones:", error);
    throw error;
  }
}

// Iniciar servidor y sincronizar BD
const startApp = async () => {
  try {
    // Establecer relaciones antes de sincronizar
    setupRelations();
    /*
    // Verificar licencia al iniciar la aplicación e imprimir días restantes
    try {
      const initLic = SecureLicenseManager.checkLicense();
      if (initLic && typeof initLic.remainingDays !== 'undefined') {
        console.log(`Estado de licencia al iniciar: ${initLic.message}`);
        console.log(`Días restantes al iniciar: ${initLic.remainingDays}`);
      } else {
        console.error('No se encontró o no se pudo leer la licencia al iniciar.');
      }
    } catch (err) {
      console.error('Error al verificar la licencia inicial:', err);
    }
    */
    // Sincronizar modelos con la base de datos
    await sequelize.sync({ alter: false }); // O { force: true } si quieres recrear las tablas en cada inicio
    console.log("✅ Tablas sincronizadas correctamente");

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📚 Documentación API: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("❌ Error crítico al iniciar la aplicación:", error);
    process.exit(1); // Termina el proceso con código de error
  }
};

// Manejo de cierre limpio
process.on('SIGINT', async () => {
  await sequelize.close();
  process.exit(0);
});

startApp();

module.exports = app;