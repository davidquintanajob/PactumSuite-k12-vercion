const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const PUBLIC_ROOT = path.join(process.cwd(), "fotoProductoGalery");
const FILE_ROOT = path.join(PUBLIC_ROOT, "facturas_auxiliares");
const ALLOWED_MIME_TYPES = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "text/plain": "txt",
  "text/csv": "csv",
  "text/html": "html",
};

const parseBase64File = (file) => {
  if (typeof file !== "string") {
    const error = new Error("archivo debe ser una data URI Base64");
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }

  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/.exec(file);
  if (!match || !ALLOWED_MIME_TYPES[match[1].toLowerCase()]) {
    const error = new Error("archivo debe ser una data URI Base64 PDF, imagen JPEG/PNG/GIF/WEBP, documento Office, CSV, TXT o HTML");
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }

  const base64 = match[2];
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0 || buffer.toString("base64").replace(/=+$/, "") !== base64.replace(/=+$/, "")) {
    const error = new Error("El contenido Base64 del archivo no es válido");
    error.status = 400;
    error.errors = [error.message];
    throw error;
  }

  return { buffer, extension: ALLOWED_MIME_TYPES[match[1].toLowerCase()] };
};

const saveFacturaAuxiliarFile = async (idEntidad, file) => {
  const { buffer, extension } = typeof file === "string" ? parseBase64File(file) : file;
  const directory = path.join(FILE_ROOT, String(idEntidad));
  await fs.mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  const filePath = path.join(directory, filename);
  await fs.writeFile(filePath, buffer, { flag: "wx" });

  return {
    filePath,
    url: `/fotoProductoGalery/facturas_auxiliares/${idEntidad}/${filename}`,
  };
};

const resolveStoredFile = (idEntidad, url) => {
  if (typeof url !== "string") return null;
  const prefix = `/fotoProductoGalery/facturas_auxiliares/${idEntidad}/`;
  const filename = url.startsWith(prefix) ? url.slice(prefix.length) : "";
  if (!/^[0-9a-f-]{36}\.(pdf|docx?|xlsx?|pptx?|jpg|png|gif|webp|txt|csv|html)$/i.test(filename)) return null;
  return path.join(FILE_ROOT, String(idEntidad), filename);
};

const stageFileForDeletion = async (idEntidad, url) => {
  const filePath = resolveStoredFile(idEntidad, url);
  if (!filePath) return null;

  const stagedPath = `${filePath}.${randomUUID()}.pending-delete`;
  try {
    await fs.rename(filePath, stagedPath);
    return { filePath, stagedPath };
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};

const restoreStagedFile = async (stagedFile) => {
  try {
    await fs.rename(stagedFile.stagedPath, stagedFile.filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const removeStagedFile = async (stagedFile) => {
  await fs.unlink(stagedFile.stagedPath);
};

module.exports = {
  parseBase64File,
  saveFacturaAuxiliarFile,
  stageFileForDeletion,
  restoreStagedFile,
  removeStagedFile,
};
