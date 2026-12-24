# Contract Manager - Frontend

<div align="center">
   <img src="Imagenes/Vista%20principal%20de%20vienvenida.png" alt="Vista principal de bienvenida" width="720" />
   <p><em>Vista principal de bienvenida</em></p>

   <img src="Imagenes/Vista%20de%20Entidades.png" alt="Vista de Entidades" width="680" />
   <p><em>Vista de Entidades</em></p>

   <img src="Imagenes/Vista%20Perfil%20de%20Usuario.png" alt="Vista Perfil de Usuario" width="680" />
   <p><em>Vista Perfil de Usuario</em></p>

   <img src="Imagenes/Vista%20en%20movil%201.png" alt="Vista en móvil 1" width="360" />
   <img src="Imagenes/Vista%20en%20Movil%202.png" alt="Vista en móvil 2" width="360" />
</div>

Sistema de gestión de contratos desarrollado con Nuxt 3, Vue 3 y Tailwind CSS. Esta aplicación permite gestionar contratos, entidades, ofertas, trabajadores y usuarios de manera eficiente.

## 🚀 Características

- **Gestión de Contratos**: Crear, editar, ver y eliminar contratos
- **Gestión de Entidades**: Administrar entidades contratantes
- **Gestión de Ofertas**: Manejar ofertas de trabajo
- **Gestión de Trabajadores**: Administrar trabajadores y sus asociaciones
- **Gestión de Usuarios**: Sistema de usuarios y autenticación
- **Tipos de Contrato**: Configuración de tipos de contratos
- **Exportación a Excel**: Exportar datos de todas las vistas
- **Interfaz Responsiva**: Diseño adaptativo para móviles y desktop
- **Autenticación JWT**: Sistema seguro de login/logout

## 🛠️ Tecnologías Utilizadas

- **Nuxt 3**: Framework de Vue.js para aplicaciones universales
- **Vue 3**: Framework progresivo de JavaScript
- **Tailwind CSS**: Framework de CSS utilitario
- **XLSX**: Biblioteca para exportación a Excel
- **Leaflet**: Biblioteca para mapas (plugin incluido)

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **npm**, **yarn** o **pnpm**
- **Backend del Contract Manager** ejecutándose en `http://localhost:4000`

## 🔧 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/davidquintanajob/Contract-Manager
   cd frontend
   ```

2. **Instalar dependencias**
   ```bash
   # Con npm
   npm install

   # Con yarn
   yarn install

   # Con pnpm
   pnpm install
   ```

3. **Configurar variables de entorno**
   
   Crea un archivo `.env` en la raíz del proyecto:
   ```env
   NUXT_PUBLIC_BACKEND_HOST=http://localhost:4000
   NUXT_PUBLIC_IA_TOKEN=tu_token_de_ia
   NUXT_PUBLIC_IA_URL=https://apigateway.avangenio.net/chat/completions
   ```
   El token de IA se utiliza únicamente desde el servidor de Nuxt para invocar el servicio de generación de plantillas; no se envía directamente desde el navegador.

4. **Verificar configuración**
   
   Asegúrate de que el archivo `nuxt.config.ts` tenga la configuración correcta del backend:
   ```typescript
   export default defineNuxtConfig({
     runtimeConfig: {
       public: {
         backendHost: process.env.NUXT_PUBLIC_BACKEND_HOST || 'http://localhost:4000'
       }
     }
   })
   ```

## 🚀 Desarrollo

### Iniciar servidor de desarrollo

```bash
# Con npm
npm run dev

# Con yarn
yarn dev

# Con pnpm
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

### Estructura del Proyecto

### Estructura del Proyecto

```
frontend/
├── components/          # Componentes reutilizables
│   ├── DataTable.vue   # Tabla de datos genérica
│   ├── Navbar.vue      # Barra de navegación
│   ├── MessageBanner.vue # Banner de mensajes
│   └── ...
├── pages/              # Páginas de la aplicación
│   ├── index.vue       # Página principal
│   ├── login.vue       # Página de login
│   ├── contratos.vue   # Gestión de contratos
│   ├── entidades.vue   # Gestión de entidades
│   └── ...
├── assets/             # Recursos estáticos
├── public/             # Archivos públicos
└── nuxt.config.ts      # Configuración de Nuxt
```

## 🏗️ Construcción para Producción

### Construir la aplicación

```bash
# Con npm
npm run build

# Con yarn
yarn build

# Con pnpm
pnpm build
```

### Previsualizar la construcción

```bash
# Con npm
npm run preview

# Con yarn
yarn preview

# Con pnpm
pnpm preview
```

## 🚀 Despliegue

### Despliegue en Vercel

1. **Conectar repositorio a Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Conecta tu repositorio de GitHub
   - Vercel detectará automáticamente que es un proyecto Nuxt

2. **Configurar variables de entorno**
   - En el dashboard de Vercel, ve a Settings > Environment Variables
   - Agrega `NUXT_PUBLIC_BACKEND_HOST` con la URL de tu backend en producción
   - Agrega `NUXT_PUBLIC_IA_TOKEN` con el token del servicio de IA
   - Agrega `NUXT_PUBLIC_IA_URL` con la URL del gateway de IA

3. **Desplegar**
   - Cada push a la rama principal desplegará automáticamente
   - O usa el botón "Deploy" en el dashboard

### Despliegue en Netlify

1. **Conectar repositorio a Netlify**
   - Ve a [netlify.com](https://netlify.com)
   - Conecta tu repositorio de GitHub
   - Usa el adaptador de Nuxt/Nitro para desplegar tanto la aplicación como sus rutas de servidor.
   - No configures `.output/public` como un sitio estático: eso omite `/api/*`.

2. **Configurar variables de entorno**
   - En Site settings > Environment variables
   - Agrega `NUXT_PUBLIC_BACKEND_HOST` con la URL de tu backend
   - Agrega `NUXT_PUBLIC_IA_TOKEN` con el token del servicio de IA
   - Agrega `NUXT_PUBLIC_IA_URL` con la URL del gateway de IA

### Despliegue en servidor propio

1. **Construir y arrancar el servidor Nitro**
   ```bash
   npm run build
   npm start
   ```

   `npm start` ejecuta `.output/server/index.mjs` y mantiene disponibles las rutas de `server/api`, incluida `/api/generate-invoice-template`. Configura `NUXT_PUBLIC_IA_TOKEN` y `NUXT_PUBLIC_IA_URL` en el entorno del proceso y coloca nginx/Apache como proxy inverso hacia el puerto de Nitro; no sirvas `.output/public` directamente.

> **Importante:** `npm run generate` produce una exportación estática y no incluye un servidor Nitro activo. La generación de plantillas con IA requiere desplegar el resultado de `npm run build` en un entorno que ejecute las rutas Nitro; vuelve a construir y publicar después de cambiar código del servidor.

## 🔐 Configuración de Autenticación

La aplicación utiliza JWT para la autenticación:

- Los tokens se almacenan en `localStorage`
- Se incluyen automáticamente en todas las peticiones al backend
- Si el token expira, el usuario es redirigido al login

## 📱 Características Responsivas

- **Mobile First**: Diseño optimizado para dispositivos móviles
- **Breakpoints**: Adaptación automática a diferentes tamaños de pantalla
- **Touch Friendly**: Interfaz optimizada para pantallas táctiles

## 🎨 Personalización

### Colores y Estilos

Los estilos se pueden personalizar editando:
- `tailwind.config.js` - Configuración de Tailwind CSS
- `assets/css/tailwind.css` - Estilos personalizados

### Componentes

Los componentes están en `components/` y pueden ser modificados según las necesidades del proyecto.

## 🐛 Solución de Problemas

### Error de hidratación
Si ves errores de hidratación en la consola, asegúrate de que:
- El backend esté ejecutándose en la URL correcta
- Las variables de entorno estén configuradas correctamente

### Problemas de CORS
Si hay problemas de CORS:
- Verifica que el backend permita peticiones desde el dominio del frontend
- Asegúrate de que las URLs estén configuradas correctamente

### Problemas de autenticación
Si hay problemas con el login:
- Verifica que el backend esté funcionando
- Revisa la consola del navegador para errores
- Asegúrate de que las credenciales sean correctas
