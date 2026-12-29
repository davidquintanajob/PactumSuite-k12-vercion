/* global process */
// controllers/productoController.js
const productoService = require('../services/productoService');
const FacturaProducto = require('../models/factura_producto');
const Entrada = require('../models/entrada');
const Salida = require('../models/salida');
const Venta = require('../models/venta');
const sequelize = require('../helpers/database');
const fs = require('fs');
const path = require('path');
const { Buffer } = require('buffer');
const Producto = require('../models/producto');
const Galeria = require('../models/galeria');

// Directorio donde se almacenarán las imágenes (raíz del proyecto)
const fotoDir = path.join(process.cwd(), 'fotoProducto');
const fotoGaleryDir = path.join(process.cwd(), 'fotoProductoGalery');

// Asegurarse de que existan las carpetas de fotos
try {
  if (!fs.existsSync(fotoDir)) {
    fs.mkdirSync(fotoDir, { recursive: true });
  }
  if (!fs.existsSync(fotoGaleryDir)) {
    fs.mkdirSync(fotoGaleryDir, { recursive: true });
  }
} catch (err) {
  console.error('Error al crear carpetas de fotos:', err);
}

const parseBase64Image = (base64Image) => {
  const match = base64Image.match(/^data:(image\/[a-zA-Z0-9+.\-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Formato de imagen inválido. Debe ser data URI (data:image/xx;base64,...)');
  }
  return {
    mime: match[1],
    data: match[2],
  };
};

const saveGalleryImages = async (productId, galleryBase64List, transaction) => {
  const galleryDir = path.join(fotoGaleryDir, String(productId));
  if (!fs.existsSync(galleryDir)) {
    fs.mkdirSync(galleryDir, { recursive: true });
  }

  const createdGalerias = [];
  const createdFiles = [];

  try {
    for (let index = 0; index < galleryBase64List.length; index += 1) {
      const base64Image = galleryBase64List[index];
      const { mime, data } = parseBase64Image(base64Image);
      let ext = mime.split('/')[1] || 'png';
      if (ext === 'jpeg') ext = 'jpg';

      const filename = `${productId}_${Date.now()}_${index}.${ext}`;
      const savedFilePath = path.join(galleryDir, filename);
      fs.writeFileSync(savedFilePath, Buffer.from(data, 'base64'));
      createdFiles.push(savedFilePath);

      const fotoPath = `/fotoProductoGalery/${productId}/${filename}`;
      const galeria = await Galeria.create({ foto: fotoPath, id_producto: productId }, { transaction });
      createdGalerias.push(galeria);
    }

    return createdGalerias;
  } catch (error) {
    createdFiles.forEach((filePath) => {
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch (e) {
        console.error('Error limpiando archivo de galería tras fallo:', e);
      }
    });
    throw error;
  }
};

const deleteGalleryFolder = (productId) => {
  const galleryDir = path.join(fotoGaleryDir, String(productId));
  if (fs.existsSync(galleryDir)) {
    fs.rmSync(galleryDir, { recursive: true, force: true });
  }
};

const backupGalleryFolder = (productId) => {
  const galleryDir = path.join(fotoGaleryDir, String(productId));
  if (!fs.existsSync(galleryDir)) return null;

  const backupDir = `${galleryDir}_backup_${Date.now()}`;
  fs.renameSync(galleryDir, backupDir);
  return backupDir;
};

const restoreGalleryBackup = (backupDir, productId) => {
  if (!backupDir || !fs.existsSync(backupDir)) return;
  const galleryDir = path.join(fotoGaleryDir, String(productId));

  if (fs.existsSync(galleryDir)) {
    fs.rmSync(galleryDir, { recursive: true, force: true });
  }
  fs.renameSync(backupDir, galleryDir);
};

const removeGalleryBackup = (backupDir) => {
  if (!backupDir || !fs.existsSync(backupDir)) return;
  fs.rmSync(backupDir, { recursive: true, force: true });
};

const formatProductoResponse = (producto) => {
  if (!producto) return producto;
  const raw = producto.toJSON ? producto.toJSON() : producto;
  return {
    ...raw,
    galerias: Array.isArray(raw.galerias) ? raw.galerias.map((g) => g.foto) : []
  };
};

const formatProductosResponse = (productos) => {
  if (!Array.isArray(productos)) return productos;
  return productos.map(formatProductoResponse);
};

const validateCantidadMayorista = (value, errors) => {
  if (value === undefined || value === null) return value;
  if ((typeof value !== 'number' && typeof value !== 'string') || !Number.isFinite(Number(value)) || Number(value) <= 0) {
    errors.push("La cantidad mayorista debe ser un número válido mayor que 0 o null");
    return undefined;
  }
  return Number(value);
};

/**
 * Obtener todos los productos
 */
const getProductos = async (req, res) => {
    try {
        // Obtener los productos desde el servicio
        const productos = await productoService.getAllProductos();

        // Verificar si hay productos
        if (!productos || productos.length === 0) {
            return res.status(200).json([]); // Retornar un array vacío si no hay productos
        }

        return res.status(200).json(formatProductosResponse(productos)); // Retornar la lista de productos
    } catch (error) {
        console.error("Error al obtener los productos:", error);
        return res.status(500).json({ errors: ["Error al obtener los productos"] });
    }
};

/**
 * Obtener un producto por ID
 */
const getProductoById = async (req, res) => {
    const { id } = req.params; // Obtener el ID del producto desde los parámetros
    try {
        const producto = await productoService.getProductoById(id);

        // Verificar si el producto fue encontrado
        if (!producto) {
            return res.status(404).json({ errors: ["Producto no encontrado"] });
        }

        return res.status(200).json(formatProductoResponse(producto)); // Retornar el producto encontrado
    } catch (error) {
        console.error("Error al obtener el producto:", error);
        return res.status(500).json({ errors: ["Error al obtener el producto"] });
    }
};

/**
 * Crear un nuevo producto
 */
const createProducto = async (req, res) => {
  const { codigo, nombre, precio, costo, precio_usd, costo_usd, precio_inspectores_cup, nota, unidadMedida, tipoProducto, cantidadExistencia, garantia_dias, cantidad_mayorista, galerias } = req.body;
  const errors = [];
  const cantidadMayorista = validateCantidadMayorista(cantidad_mayorista, errors);

  // Validar campos requeridos
  if (!codigo || !nombre || precio === undefined || costo === undefined || precio_usd === undefined || costo_usd === undefined || !unidadMedida || !tipoProducto) {
    errors.push("Los campos obligatorios son: codigo, nombre, precio, costo, precio_usd, costo_usd, unidadMedida, tipoProducto");
  }

  // Validar formato del código
  if (codigo) {
    if (codigo.length < 2 || codigo.length > 20) {
      errors.push("El código debe tener entre 2 y 20 caracteres");
    }
    if (!/^[A-Za-z0-9_-]+$/.test(codigo)) {
      errors.push("El código solo puede contener letras, números, guiones y guiones bajos");
    }
  }

  // Validar formato del nombre
  if (nombre) {
    if (nombre.length < 2 || nombre.length > 100) {
      errors.push("El nombre debe tener entre 2 y 100 caracteres");
    }
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()]+$/.test(nombre)) {
      errors.push("El nombre contiene caracteres no válidos");
    }
  }

  // Validar precio
  if (precio !== undefined) {
    if (typeof precio !== 'number' && typeof precio !== 'string') {
      errors.push("El precio debe ser un número");
    } else {
      const precioNum = parseFloat(precio);
      if (isNaN(precioNum)) {
        errors.push("El precio debe ser un número válido");
      } else if (precioNum < 0) {
        errors.push("El precio no puede ser negativo");
      }
    }
  }

  // Validar precio_usd
  if (precio_usd !== undefined) {
    if (typeof precio_usd !== 'number' && typeof precio_usd !== 'string') {
      errors.push("El precio_usd debe ser un número");
    } else {
      const precioUsdNum = parseFloat(precio_usd);
      if (isNaN(precioUsdNum)) {
        errors.push("El precio_usd debe ser un número válido");
      } else if (precioUsdNum < 0) {
        errors.push("El precio_usd no puede ser negativo");
      }
    }
  }

  // Validar precio_inspectores_cup
  if (precio_inspectores_cup !== undefined) {
    if (typeof precio_inspectores_cup !== 'number' && typeof precio_inspectores_cup !== 'string') {
      errors.push("El precio_inspectores_cup debe ser un número");
    } else {
      const precioInspectoresNum = parseFloat(precio_inspectores_cup);
      if (isNaN(precioInspectoresNum)) {
        errors.push("El precio_inspectores_cup debe ser un número válido");
      } else if (precioInspectoresNum < 0) {
        errors.push("El precio_inspectores_cup no puede ser negativo");
      }
    }
  }

  // Validar costo
  if (costo !== undefined) {
    if (typeof costo !== 'number' && typeof costo !== 'string') {
      errors.push("El costo debe ser un número");
    } else {
      const costoNum = parseFloat(costo);
      if (isNaN(costoNum)) {
        errors.push("El costo debe ser un número válido");
      } else if (costoNum < 0) {
        errors.push("El costo no puede ser negativo");
      }
    }
  }

  // Validar costo_usd
  if (costo_usd !== undefined) {
    if (typeof costo_usd !== 'number' && typeof costo_usd !== 'string') {
      errors.push("El costo_usd debe ser un número");
    } else {
      const costoUsdNum = parseFloat(costo_usd);
      if (isNaN(costoUsdNum)) {
        errors.push("El costo_usd debe ser un número válido");
      } else if (costoUsdNum < 0) {
        errors.push("El costo_usd no puede ser negativo");
      }
    }
  }

  // Validar unidadMedida
  if (unidadMedida) {
    if (unidadMedida.length < 1 || unidadMedida.length > 50) {
      errors.push("La unidad de medida debe tener entre 1 y 50 caracteres");
    }
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()/]+$/.test(unidadMedida)) {
      errors.push("La unidad de medida contiene caracteres no válidos");
    }
  }

  // Validar nota (opcional)
  if (nota && nota.length > 500) {
    errors.push("La nota no puede tener más de 500 caracteres");
  }

  // Validar tipoProducto
  if (tipoProducto) {
    if (tipoProducto.length < 1 || tipoProducto.length > 100) {
      errors.push("El tipo de producto debe tener entre 1 y 100 caracteres");
    }
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()]+$/.test(tipoProducto)) {
      errors.push("El tipo de producto contiene caracteres no válidos");
    }
  }

  // Validar cantidadExistencia (opcional, pero si se proporciona, validar)
  if (cantidadExistencia !== undefined) {
    if (typeof cantidadExistencia !== 'number' && typeof cantidadExistencia !== 'string') {
      errors.push("La cantidad de existencia debe ser un número");
    } else {
      const cantidadNum = parseFloat(cantidadExistencia);
      if (isNaN(cantidadNum)) {
        errors.push("La cantidad de existencia debe ser un número válido");
      } else if (cantidadNum < 0) {
        errors.push("La cantidad de existencia no puede ser negativa");
      }
    }
  }

  // Validar galerias (opcional)
  if (galerias !== undefined) {
    if (!Array.isArray(galerias)) {
      errors.push("El campo galerias debe ser un arreglo de strings base64");
    } else {
      galerias.forEach((item, index) => {
        if (typeof item !== 'string' || !/^data:(image\/[a-zA-Z0-9+.\-]+);base64,/.test(item)) {
          errors.push(`La galería en la posición ${index} debe ser una cadena base64 válida`);
        }
      });
    }
  }

  // Si hay errores de validación, retornarlos todos juntos
  if (errors.length > 0) {
    return res.status(400).json({
      errors: errors
    });
  }

  // Verificar si el código ya existe
  try {
    const productoExists = await productoService.productoExists(codigo);
    if (productoExists) {
      return res.status(400).json({
        errors: [`Ya existe un producto con el código: ${codigo}`]
      });
    }
  } catch (error) {
    console.error("Error al verificar el código del producto:", error);
    return res.status(500).json({
      errors: ["Error al crear el producto"]
    });
  }

  const productoData = {
    codigo,
    nombre,
    precio: parseFloat(precio),
    precio_usd: parseFloat(precio_usd),
    precio_inspectores_cup: parseFloat(precio_inspectores_cup) || 0.00,
    costo: parseFloat(costo),
    costo_usd: parseFloat(costo_usd),
    nota: nota || null,
    unidadMedida,
    tipoProducto,
    cantidadExistencia: 0.00, // Siempre 0.00 al crear, ignorar si se proporciona
    garantia_dias: garantia_dias,
    cantidad_mayorista: cantidadMayorista === undefined ? null : cantidadMayorista,
  };
  // Crear producto dentro de una transacción: crear registro DB, luego guardar imagen (si viene)
  const fotoBase64 = req.body.foto; // opcional
  let createdProducto = null;
  let savedFilePath = null;

  const t = await sequelize.transaction();
  try {
    createdProducto = await Producto.create(productoData, { transaction: t });

    if (fotoBase64) {
      const match = fotoBase64.match(/^data:(image\/[a-zA-Z0-9+.\-]+);base64,(.+)$/);
      if (!match) throw new Error('Formato de imagen inválido. Debe ser data URI (data:image/xx;base64,...)');
      const mime = match[1];
      const b64data = match[2];
      let ext = mime.split('/')[1] || 'png';
      if (ext === 'jpeg') ext = 'jpg';

      const filename = `${createdProducto.id_producto}.${ext}`;
      savedFilePath = path.join(fotoDir, filename);

      fs.writeFileSync(savedFilePath, Buffer.from(b64data, 'base64'));

      // Guardar ruta pública en DB
      createdProducto.foto = `/fotoProducto/${filename}`;
      await createdProducto.save({ transaction: t });
    }

    if (galerias && Array.isArray(galerias) && galerias.length > 0) {
      await saveGalleryImages(createdProducto.id_producto, galerias, t);
    }

    await t.commit();

    const createdProductWithGallery = await productoService.getProductoById(createdProducto.id_producto);

    return res.status(201).json({
      data: {
        id_producto: createdProductWithGallery.id_producto,
        codigo: createdProductWithGallery.codigo,
        nombre: createdProductWithGallery.nombre,
        precio: createdProductWithGallery.precio,
        precio_usd: createdProductWithGallery.precio_usd,
        precio_inspectores_cup: createdProductWithGallery.precio_inspectores_cup,
        costo: createdProductWithGallery.costo,
        costo_usd: createdProductWithGallery.costo_usd,
        nota: createdProductWithGallery.nota,
        unidadMedida: createdProductWithGallery.unidadMedida,
        tipoProducto: createdProductWithGallery.tipoProducto,
        cantidadExistencia: createdProductWithGallery.cantidadExistencia,
        resto_venta: createdProductWithGallery.resto_venta,
        resto_salida: createdProductWithGallery.resto_salida,
        resto_entrada: createdProductWithGallery.resto_entrada,
        garantia_dias: createdProductWithGallery.garantia_dias,
        cantidad_mayorista: createdProductWithGallery.cantidad_mayorista,
        foto: createdProductWithGallery.foto || null,
        galerias: createdProductWithGallery.galerias || []
      }
    });
  } catch (error) {
    await t.rollback();
    // Si se creó un archivo, eliminarlo
    try {
      if (savedFilePath && fs.existsSync(savedFilePath)) fs.unlinkSync(savedFilePath);
      if (createdProducto) deleteGalleryFolder(createdProducto.id_producto);
    } catch (e) {
      console.error('Error al eliminar archivo tras rollback:', e);
    }
    console.error("Error al crear el producto:", error);
    return res.status(500).json({
      errors: ["Error al crear el producto"]
    });
  }
};

/**
 * Actualizar un producto
 */
const updateProducto = async (req, res) => {
    const { id } = req.params;
    const { codigo, nombre, precio, costo, precio_usd, costo_usd, precio_inspectores_cup, nota, unidadMedida, tipoProducto, garantia_dias, cantidad_mayorista, galerias } = req.body;
    const errors = [];
    const cantidadMayorista = validateCantidadMayorista(cantidad_mayorista, errors);

    // Validar que se proporcione al menos un campo para actualizar (cantidadExistencia se ignora)
    if (!codigo && !nombre && precio === undefined && costo === undefined && costo_usd === undefined && precio_inspectores_cup === undefined && nota === undefined && unidadMedida === undefined && tipoProducto === undefined && garantia_dias === undefined && cantidad_mayorista === undefined && galerias === undefined && req.body.foto === undefined) {
      return res.status(400).json({
        errors: ["Se debe proporcionar al menos un campo para actualizar: codigo, nombre, precio, costo, nota, unidadMedida, tipoProducto, garantia_dias, cantidad_mayorista, foto o galerias"]
      });
    }

    // Validar formato del código si se proporciona
    if (codigo) {
      if (codigo.length < 2 || codigo.length > 20) {
        errors.push("El código debe tener entre 2 y 20 caracteres");
      }
      if (!/^[A-Za-z0-9_-]+$/.test(codigo)) {
        errors.push("El código solo puede contener letras, números, guiones y guiones bajos");
      }
    }

    // Validar formato del nombre si se proporciona
    if (nombre) {
      if (nombre.length < 2 || nombre.length > 100) {
        errors.push("El nombre debe tener entre 2 y 100 caracteres");
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()]+$/.test(nombre)) {
        errors.push("El nombre contiene caracteres no válidos");
      }
    }

    // Validar precio si se proporciona
    if (precio !== undefined) {
      if (typeof precio !== 'number' && typeof precio !== 'string') {
        errors.push("El precio debe ser un número");
      } else {
        const precioNum = parseFloat(precio);
        if (isNaN(precioNum)) {
          errors.push("El precio debe ser un número válido");
        } else if (precioNum < 0) {
          errors.push("El precio no puede ser negativo");
        }
      }
    }

    // Validar precio_usd si se proporciona
    if (precio_usd !== undefined) {
      if (typeof precio_usd !== 'number' && typeof precio_usd !== 'string') {
        errors.push("El precio_usd debe ser un número");
      } else {
        const precioUsdNum = parseFloat(precio_usd);
        if (isNaN(precioUsdNum)) {
          errors.push("El precio_usd debe ser un número válido");
        } else if (precioUsdNum < 0) {
          errors.push("El precio_usd no puede ser negativo");
        }
      }
    }

    // Validar costo si se proporciona
    if (costo !== undefined) {
      if (typeof costo !== 'number' && typeof costo !== 'string') {
        errors.push("El costo debe ser un número");
      } else {
        const costoNum = parseFloat(costo);
        if (isNaN(costoNum)) {
          errors.push("El costo debe ser un número válido");
        } else if (costoNum < 0) {
          errors.push("El costo no puede ser negativo");
        }
      }
    }

    // Validar costo_usd si se proporciona
    if (costo_usd !== undefined) {
      if (typeof costo_usd !== 'number' && typeof costo_usd !== 'string') {
        errors.push("El costo_usd debe ser un número");
      } else {
        const costoUsdNum = parseFloat(costo_usd);
        if (isNaN(costoUsdNum)) {
          errors.push("El costo_usd debe ser un número válido");
        } else if (costoUsdNum < 0) {
          errors.push("El costo_usd no puede ser negativo");
        }
      }
    }

    // Validar precio_inspectores_cup si se proporciona
    if (precio_inspectores_cup !== undefined) {
      if (typeof precio_inspectores_cup !== 'number' && typeof precio_inspectores_cup !== 'string') {
        errors.push("El precio_inspectores_cup debe ser un número");
      } else {
        const precioInspectoresNum = parseFloat(precio_inspectores_cup);
        if (isNaN(precioInspectoresNum)) {
          errors.push("El precio_inspectores_cup debe ser un número válido");
        } else if (precioInspectoresNum < 0) {
          errors.push("El precio_inspectores_cup no puede ser negativo");
        }
      }
    }

    // Validar nota si se proporciona
    if (nota && nota.length > 500) {
      errors.push("La nota no puede tener más de 500 caracteres");
    }

    // Validar unidadMedida si se proporciona
    if (unidadMedida !== undefined) {
      if (unidadMedida.length < 1 || unidadMedida.length > 50) {
        errors.push("La unidad de medida debe tener entre 1 y 50 caracteres");
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()/]+$/.test(unidadMedida)) {
        errors.push("La unidad de medida contiene caracteres no válidos");
      }
    }

    // Validar tipoProducto si se proporciona
    if (tipoProducto) {
      if (tipoProducto.length < 1 || tipoProducto.length > 100) {
        errors.push("El tipo de producto debe tener entre 1 y 100 caracteres");
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-_.,()]+$/.test(tipoProducto)) {
        errors.push("El tipo de producto contiene caracteres no válidos");
      }
    }

    // Validar galerias (opcional)
    if (galerias !== undefined) {
      if (!Array.isArray(galerias)) {
        errors.push("El campo galerias debe ser un arreglo de strings base64");
      } else {
        galerias.forEach((item, index) => {
          if (typeof item !== 'string' || !/^data:(image\/[a-zA-Z0-9+.\-]+);base64,/.test(item)) {
            errors.push(`La galería en la posición ${index} debe ser una cadena base64 válida`);
          }
        });
      }
    }

    // Si hay errores de validación, retornarlos todos juntos
    if (errors.length > 0) {
      return res.status(400).json({
        errors: errors
      });
    }
    
    try {
      // Verificar si el producto existe
      const producto = await productoService.getProductoById(id);
      if (!producto) {
        return res.status(404).json({ errors: ["Producto no encontrado"] });
      }
  
      // Preparar los datos para la actualización
      const updatedProductoData = {};
  
      // Actualizar cada campo solo si se proporciona
      if (codigo) {
        // Verificar si el nuevo código ya existe (excepto para el mismo producto)
        const productoExists = await productoService.productoExists(codigo);
        if (productoExists && producto.codigo !== codigo) {
          return res.status(400).json({
            errors: [`Ya existe un producto con el código: ${codigo}`]
          });
        }
        updatedProductoData.codigo = codigo;
      }
  
      if (nombre) {
        updatedProductoData.nombre = nombre;
      }
  
      if (precio !== undefined) {
        updatedProductoData.precio = parseFloat(precio);
      }

      if (precio_inspectores_cup !== undefined) {
        updatedProductoData.precio_inspectores_cup = parseFloat(precio_inspectores_cup);
      }

      if (precio_usd !== undefined) {
        updatedProductoData.precio_usd = parseFloat(precio_usd);
      }

      if (costo !== undefined) {
        updatedProductoData.costo = parseFloat(costo);
      }

      if (costo_usd !== undefined) {
        updatedProductoData.costo_usd = parseFloat(costo_usd);
      }
  
      if (nota !== undefined) {
        updatedProductoData.nota = nota;
      }

      if (unidadMedida !== undefined) {
        updatedProductoData.unidadMedida = unidadMedida;
      }

      if (tipoProducto !== undefined) {
        updatedProductoData.tipoProducto = tipoProducto;
      }

      if (garantia_dias !== undefined) {
        updatedProductoData.garantia_dias = garantia_dias;
      }

      if (cantidad_mayorista !== undefined) {
        updatedProductoData.cantidad_mayorista = cantidadMayorista;
      }

      // Manejar foto si viene en el body (formato base64 data URI)
      if (req.body.foto) {
        const fotoBase64 = req.body.foto;
        const match = fotoBase64.match(/^data:(image\/[a-zA-Z0-9+.\-]+);base64,(.+)$/);
        if (!match) {
          return res.status(400).json({ errors: ["Formato de imagen inválido. Debe ser data URI (data:image/xx;base64,...) "] });
        }
        const mime = match[1];
        const b64data = match[2];
        let ext = mime.split('/')[1] || 'png';
        if (ext === 'jpeg') ext = 'jpg';

        // Eliminar foto previa si existía
        if (producto.foto) {
          try {
            const previousFilename = path.basename(producto.foto);
            const previousPath = path.join(fotoDir, previousFilename);
            if (fs.existsSync(previousPath)) fs.unlinkSync(previousPath);
          } catch (e) {
            console.error('Error eliminando foto previa:', e);
          }
        }

        const filename = `${producto.id_producto}.${ext}`;
        const savedFilePath = path.join(fotoDir, filename);
        try {
          fs.writeFileSync(savedFilePath, Buffer.from(b64data, 'base64'));
          updatedProductoData.foto = `/fotoProducto/${filename}`;
        } catch (e) {
          console.error('Error guardando nueva foto:', e);
          return res.status(500).json({ errors: ["Error al guardar la imagen"] });
        }
      }

      let galleryBackupDir = null;
      const t = await sequelize.transaction();
      try {
        // Actualizar el producto
        const updatedProducto = await productoService.updateProducto(id, updatedProductoData, t);
        if (!updatedProducto) {
          await t.rollback();
          return res.status(500).json({ errors: ["No se pudo actualizar el producto"] });
        }

        if (galerias !== undefined) {
          // Respaldar carpeta de galería existente antes de reemplazarla
          galleryBackupDir = backupGalleryFolder(producto.id_producto);

          // Eliminar registros de galería existentes para este producto
          await Galeria.destroy({ where: { id_producto: producto.id_producto }, transaction: t });

          if (Array.isArray(galerias) && galerias.length > 0) {
            await saveGalleryImages(producto.id_producto, galerias, t);
          }
        }

        await t.commit();
        removeGalleryBackup(galleryBackupDir);
      } catch (errorInner) {
        await t.rollback();

        // Si hubo un respaldo de galería, restaurarlo
        try {
          restoreGalleryBackup(galleryBackupDir, producto.id_producto);
        } catch (restoreErr) {
          console.error('Error al restaurar galería tras rollback:', restoreErr);
        }

        console.error("Error al actualizar el producto con galerias:", errorInner);
        return res.status(500).json({ errors: ["Error al actualizar el producto"] });
      }

      // Obtener el producto actualizado
      const updatedProduct = await productoService.getProductoById(id);
      return res.status(200).json(updatedProduct);
    } catch (error) {
      console.error("Error al actualizar el producto:", error);
      return res.status(500).json({ errors: ["Error al actualizar el producto"] });
    }
};

/**
 * Eliminar un producto
 */
const deleteProducto = async (req, res) => {
  const { id } = req.params;

    try {
    // Verificar si el producto existe antes de intentar eliminarlo
    const producto = await productoService.getProductoById(id);
    if (!producto) {
      return res.status(404).json({ 
        errors: ["Producto no encontrado"] 
      });
    }

    // Validar si el producto está asociado a alguna factura (factura_producto)
    const facturaUso = await FacturaProducto.findOne({ where: { id_producto: id } });
    if (facturaUso) {
      return res.status(400).json({
        errors: ["Este producto ya ha sido usado para crear alguna factura. Debe eliminar la factura primero."]
      });
    }

      // Si no está asociado a facturas, eliminar entradas y salidas relacionadas dentro de una transacción
      const t = await sequelize.transaction();
      let deletedFilePath = null;
      try {
        await Entrada.destroy({ where: { id_producto: id }, transaction: t });
        await Salida.destroy({ where: { id_producto: id }, transaction: t });

        // Si hay foto, preparar ruta para eliminar
        if (producto.foto) {
          const filename = path.basename(producto.foto);
          deletedFilePath = path.join(fotoDir, filename);
        }

        // Eliminar el producto
        await producto.destroy({ transaction: t });

        // Eliminar archivo físico si existe
        if (deletedFilePath && fs.existsSync(deletedFilePath)) {
            fs.unlinkSync(deletedFilePath);
        }
        deleteGalleryFolder(id);

        await t.commit();

        return res.status(200).json({ 
          producto: {
            id_producto: producto.id_producto,
            codigo: producto.codigo,
            nombre: producto.nombre,
            unidadMedida: producto.unidadMedida
          }
        });
      } catch (err) {
        await t.rollback();
        console.error("Error en transacción al eliminar producto y sus entradas/salidas:", err);
        return res.status(500).json({ errors: ["Error al eliminar el producto"] });
      }
  } catch (error) {
    console.error("Error al eliminar el producto:", error);
    return res.status(500).json({ 
      errors: ["Error al eliminar el producto"]
    });
  }
};

/**
 * Filtrar productos por múltiples criterios con paginación
 */
const filterProductos = async (req, res) => {
  try {
    const filters = req.body;
    const page = parseInt(req.params.page) || 1;
    const limit = parseInt(req.params.limit) || 10;

    // Validar parámetros de paginación
    if (page < 1) {
      return res.status(400).json({
        errors: ["El número de página debe ser mayor a 0"]
      });
    }

    const result = await productoService.filterProductos(filters, page, limit);
    
    res.status(200).json({
      data: result.productos,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error en el controlador al filtrar productos:', error);
    res.status(500).json({
      errors: ["Error al filtrar productos"]
    });
  }
};

/**
 * Obtener un producto por código
 */
const getProductoByCodigo = async (req, res) => {
    const { codigo } = req.params;
    try {
        const producto = await productoService.getProductoByCodigo(codigo);

        // Verificar si el producto fue encontrado
        if (!producto) {
            return res.status(404).json({ errors: ["Producto no encontrado"] });
        }

        return res.status(200).json(formatProductoResponse(producto)); // Retornar el producto encontrado
    } catch (error) {
        console.error("Error al obtener el producto:", error);
        return res.status(500).json({ errors: ["Error al obtener el producto"] });
    }
};

const updateSubsoftware = async (req, res) => {
    const rawProductId = req.params.id_producto;
    const { tipo, cantidad, id_tipo } = req.body || {};
    const productId = /^\d+$/.test(rawProductId) ? Number(rawProductId) : NaN;
    const movementId = typeof id_tipo === 'number' || (typeof id_tipo === 'string' && /^\d+$/.test(id_tipo))
      ? Number(id_tipo)
      : NaN;

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return res.status(400).json({ errors: ["id_producto debe ser un entero positivo"] });
    }
    if (!['venta', 'salida', 'entrada'].includes(tipo)) {
      return res.status(400).json({ errors: ['tipo debe ser "venta", "salida" o "entrada"'] });
    }
    if (typeof cantidad !== 'number' || !Number.isFinite(cantidad) || cantidad < 0) {
      return res.status(400).json({ errors: ['cantidad debe ser un número válido mayor o igual a 0'] });
    }
    if (!Number.isSafeInteger(movementId) || movementId <= 0) {
      return res.status(400).json({ errors: ['id_tipo debe ser un entero positivo'] });
    }

    const movementConfig = {
      venta: {
        model: Venta,
        idField: 'id_venta',
        remainderField: 'resto_venta',
        sumField: 'suma_resta_venta',
      },
      salida: {
        model: Salida,
        idField: 'id_salida',
        remainderField: 'resto_salida',
        sumField: 'suma_resta_salida',
      },
      entrada: {
        model: Entrada,
        idField: 'id_entrada',
        remainderField: 'resto_entrada',
        sumField: 'suma_resta_entrada',
      },
    }[tipo];

    try {
      const result = await sequelize.transaction(async (transaction) => {
        const producto = await Producto.findByPk(productId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!producto) {
          const error = new Error('Producto no encontrado');
          error.status = 404;
          error.errors = [error.message];
          throw error;
        }

        const movimiento = await movementConfig.model.findOne({
          where: {
            [movementConfig.idField]: movementId,
            id_producto: productId,
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!movimiento) {
          const error = new Error(`${tipo} no encontrada para el producto indicado`);
          error.status = 404;
          error.errors = [error.message];
          throw error;
        }

        const cantidadDividida = cantidad / 10;
        const parteDecimal = Number((cantidadDividida - Math.floor(cantidadDividida)).toFixed(12));
        const restoActual = Number(producto.get(movementConfig.remainderField));
        if (!Number.isFinite(restoActual)) {
          throw new Error(`El resto almacenado para ${tipo} no es válido`);
        }

        const sumaResto = Number((restoActual + parteDecimal).toFixed(12));
        const seCompletaUnidad = sumaResto >= 1;
        const nuevoResto = seCompletaUnidad
          ? Number((sumaResto - 1).toFixed(12))
          : sumaResto;

        await producto.update({
          [movementConfig.remainderField]: nuevoResto,
        }, { transaction });

        if (seCompletaUnidad) {
          await movimiento.update({
            [movementConfig.sumField]: 1,
          }, { transaction });
        }

        return {
          id_producto: productId,
          tipo,
          id_tipo: movementId,
          parte_decimal: parteDecimal,
          [movementConfig.remainderField]: nuevoResto,
          [movementConfig.sumField]: seCompletaUnidad
            ? 1
            : Number(movimiento.get(movementConfig.sumField)),
        };
      });

      return res.status(200).json({ data: result });
    } catch (error) {
      console.error('Error al actualizar el resto del producto:', error);
      return res.status(error.status || 500).json({
        errors: error.errors || [error.message || 'Error al actualizar el resto del producto'],
      });
    }
};

module.exports = {
    getProductos,
    getProductoById,
    createProducto,
    updateProducto,
    updateSubsoftware,
    deleteProducto,
    filterProductos,
    getProductoByCodigo,
};
