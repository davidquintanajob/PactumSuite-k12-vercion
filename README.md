# Backend - Gestión de Contratos y Ofertas

Este es el backend de un sistema de gestión de contratos, ofertas y entidades. Proporciona una API REST completa con autenticación JWT, documentación Swagger y base de datos PostgreSQL.

## ⚡ Inicio rápido

1. **Instalar dependencias:** `npm install` o `yarn install`
2. **Crear un archivo `.env`** en la raíz con las variables de entorno (ver sección [Configurar variables de entorno](#3-configurar-variables-de-entorno)).
3. Iniciar el servidor: `npm run dev` o `yarn dev`.

Documentación de la API (Swagger): `http://localhost:PORT/api-docs` (el puerto es el definido en tu `.env`, ej. 4000).

## 🚀 Características

- **API REST** con Express.js
- **Autenticación JWT** para seguridad
- **Base de datos PostgreSQL** con Sequelize ORM
- **Documentación automática** con Swagger
- **Logging** con Winston
- **Validaciones** robustas en endpoints
- **Gestión de relaciones** entre entidades
- **CORS** configurado para frontend

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **npm** o **yarn**
- **PostgreSQL** (versión 12 o superior)
- **Git**

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/davidquintanajob/Contract-Manager
cd PactumSuite-backedn
```

### 2. Instalar dependencias

Es necesario instalar las dependencias del proyecto antes de ejecutar la API:

```bash
# Con npm
npm install

# O con yarn
yarn install
```

### 3. Configurar variables de entorno

Debes crear un archivo `.env` en la raíz del proyecto con las variables necesarias para el servidor, la base de datos y la autenticación JWT.

**Crear el archivo `.env`:**

```bash
# En Windows (PowerShell)
New-Item .env -ItemType File

# En Linux/Mac o Git Bash
touch .env
```

**Variables de entorno requeridas** (copiar y ajustar en tu `.env`):

```env
# Configuración del servidor
PORT=4000
CORS_OPTIONS=*
ENVIRONMENT=development #production

# Configuración de JWT
JWT_SECRET=tu_clave_secreta_jwt_super_segura
REFRESH_TOKEN_SECRET=tu_clave_secreta_refresh_token_super_segura

# Configuración de la base de datos local
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=pg
DB_HOST=localhost
DB_DIALECT=postgres

# Servicio de IA para generar plantillas de factura
OPENAI_API_KEY=tu_token_de_ia
OPENAI_API_URL=https://apigateway.avangenio.net/chat/completions
```

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto en el que escucha el servidor (ej. 4000) |
| `CORS_OPTIONS` | Orígenes permitidos para CORS (`*` = todos) |
| `ENVIRONMENT` | Entorno: `development` o `production` |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT |
| `REFRESH_TOKEN_SECRET` | Clave secreta para refresh tokens |
| `DB_NAME` | Nombre de la base de datos PostgreSQL |
| `DB_USER` | Usuario de PostgreSQL |
| `DB_PASSWORD` | Contraseña de PostgreSQL |
| `DB_HOST` | Host de PostgreSQL (ej. localhost) |
| `DB_DIALECT` | Dialecto de BD (postgres) |
| `OPENAI_API_KEY` | Token privado del servicio de IA usado por el endpoint de plantillas de factura |
| `OPENAI_API_URL` | URL del endpoint del servicio de IA |

> **Importante:** No subas el archivo `.env` al repositorio; contiene datos sensibles. Asegúrate de que esté en `.gitignore`.

### 4. Configurar la base de datos

1. **Crear la base de datos PostgreSQL:**

```sql
CREATE DATABASE contract_manager;
```

2. **Crear un usuario (opcional):**

```sql
CREATE USER tu_usuario WITH PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE contract_manager TO tu_usuario;
```

### 5. Ejecutar el proyecto

#### Modo desarrollo (con nodemon):
```bash
npm run dev
# o
yarn dev
```

#### Modo producción:
```bash
npm start
# o
yarn start
```

El servidor estará disponible en: `http://localhost:4000`

## 📚 Documentación de la API

Una vez que el servidor esté ejecutándose, puedes acceder a la documentación automática de la API:

- **Swagger UI**: `http://localhost:4000/api-docs`

## 🗄️ Estructura de la Base de Datos

El sistema incluye las siguientes entidades principales:

- **Usuarios** - Gestión de usuarios del sistema
- **Entidades** - Organizaciones o empresas
- **Tipos de Contrato** - Categorías de contratos
- **Contratos** - Contratos principales
- **Ofertas** - Ofertas de trabajo
- **Trabajadores Autorizados** - Trabajadores con permisos
- **Contrato-Trabajador** - Relación entre contratos y trabajadores

## 🔧 Scripts Disponibles

```bash
# Desarrollo con recarga automática
npm run dev

# Producción
npm start

# Linting (si está configurado)
npm run lint
```

## 🔒 Autenticación

El sistema utiliza autenticación JWT. Para acceder a los endpoints protegidos:

1. **Registrarse/Iniciar sesión** en `/usuario/register` o `/usuario/login`
2. **Obtener el token JWT** de la respuesta
3. **Incluir el token** en el header `Authorization: Bearer <token>`

## 🌐 Endpoints Principales

### Usuarios
- `POST /usuario/register` - Registrar usuario
- `POST /usuario/login` - Iniciar sesión
- `GET /usuario` - Obtener usuarios
- `PUT /usuario/UpdateUsuario/:id` - Actualizar usuario
- `DELETE /usuario/DeleteUsuario/:id` - Eliminar usuario

### Contratos
- `GET /contrato` - Obtener contratos
- `POST /contrato/CreateContrato` - Crear contrato
- `PUT /contrato/UpdateContrato/:id` - Actualizar contrato
- `DELETE /contrato/DeleteContrato/:id` - Eliminar contrato

### Entidades
- `GET /entidad` - Obtener entidades
- `POST /entidad/CreateEntidad` - Crear entidad
- `PUT /entidad/UpdateEntidad/:id` - Actualizar entidad
- `DELETE /entidad/DeleteEntidad/:id` - Eliminar entidad

### Ofertas
- `GET /oferta` - Obtener ofertas
- `POST /oferta/CreateOferta` - Crear oferta
- `PUT /oferta/UpdateOferta/:id` - Actualizar oferta
- `DELETE /oferta/DeleteOferta/:id` - Eliminar oferta

## 🚀 Despliegue en Producción

### 1. Preparar el entorno

```bash
# Instalar dependencias de producción
npm ci --only=production

# Configurar variables de entorno para producción
NODE_ENV=production
```

### 2. Usando PM2 (recomendado)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar la aplicación
pm2 start app.js --name "contract-manager-backend"

# Configurar inicio automático
pm2 startup
pm2 save
```

### 3. Usando Docker (opcional)

Crear un `Dockerfile`:

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 4000
CMD ["npm", "start"]
```

```bash
# Construir imagen
docker build -t contract-manager-backend .

# Ejecutar contenedor
docker run -p 4000:4000 --env-file .env contract-manager-backend
```

## 🔍 Troubleshooting

### Problemas comunes:

1. **Error de conexión a la base de datos:**
   - Verificar que PostgreSQL esté ejecutándose
   - Comprobar credenciales en `.env`
   - Verificar que la base de datos exista

2. **Puerto ya en uso:**
   - Cambiar el puerto en `.env`
   - O matar el proceso que usa el puerto

3. **Errores de dependencias:**
   - Eliminar `node_modules` y `package-lock.json`
   - Ejecutar `npm install` nuevamente