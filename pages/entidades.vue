<template>
    <div class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
      <SeoMeta title="Entidades - Contract Manager" description="Gestiona proveedores, clientes y otras entidades." canonical="/entidades" />
      <Navbar />
    <div v-if="errorBanner"
      class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 pointer-events-none">
      <MessageBanner :title="errorBanner.title" :description="errorBanner.description" :type="errorBanner.type"
        @close="errorBanner = null" class="pointer-events-auto" />
    </div>
    <div v-if="showConfirmBanner" class="fixed top-24 left-1/2 transform -translate-x-1/2 z-[10000] w-full max-w-md px-4 pointer-events-auto">
      <ConfirmBanner
        :title="'¿Estás seguro que deseas eliminar esta entidad?'"
        :description="'Esta acción no se puede deshacer.'"
        :icon="deleteIcon"
        type="warning"
        @confirm="confirmDeleteEntidad"
        @close="showConfirmBanner = false"
      />
    </div>
      <!-- Barra de búsqueda y filtros -->
      <div class="w-[95%] mx-auto px-4 py-4 md:py-4 mt-20 md:mt-0">
        <div class="bg-white rounded-lg shadow-md p-4">
        <!-- Campo de búsqueda principal (siempre visible) -->
        <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">Buscar por nombre</label>
              <div class="relative">
            <input type="text" v-model="nombre" placeholder="Ingrese el nombre..."
                  class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                @keyup.enter="handleSearch">
                <div class="absolute left-3 top-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
              </div>
            </div>
          </div>
  
          <!-- Botón para mostrar/ocultar filtros en móvil -->
          <div class="md:hidden flex justify-between items-center mb-4">
          <button @click="showFilters = !showFilters" class="flex items-center text-primary hover:brightness-90">
              <span class="mr-2">Filtros adicionales</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transform transition-transform"
              :class="{ 'rotate-180': showFilters }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
  
        <!-- Campos adicionales (colapsables en móvil) -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4"
          :class="{ 'hidden md:grid': !showFilters }">
          <!-- Buscar por dirección -->
          <div class="w-full">
                <label class="block text-sm font-medium text-gray-700 mb-1">Buscar por dirección</label>
                <div class="relative">
              <input type="text" v-model="direccion" placeholder="Ingrese la dirección..."
                    class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                @keyup.enter="handleSearch">
                  <div class="absolute left-3 top-2.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              
          <!-- Teléfono -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input type="text" v-model="telefono" placeholder="Ingrese teléfono"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
              </div>
  
          <!-- Cuenta bancaria -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Cuenta bancaria</label>
            <input type="text" v-model="cuenta_bancaria" placeholder="Ingrese cuenta bancaria"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keyup.enter="handleSearch">
              </div>
  
          <!-- Tipo de entidad -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de entidad</label>
            <input type="text" v-model="tipo_entidad" placeholder="Ingrese tipo de entidad"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keyup.enter="handleSearch">
              </div>
  
          <!-- Código REEUP -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Código REEUP</label>
            <input type="text" v-model="codigo_reo" placeholder="Ingrese código REEUP"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keyup.enter="handleSearch">
            </div>

          <!-- Organismo -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Organismo</label>
            <input type="text" v-model="organismo" placeholder="Ingrese organismo"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>

          <!-- Consecutivo -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Consecutivo</label>
            <input type="text" v-model="consecutivo" placeholder="Ingrese consecutivo"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
          </div>
  
          <!-- Botón de búsqueda y exportar -->
          <div class="flex justify-end mt-4 gap-2">
            <button @click="handleSearch"
              class="px-6 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-colors">
              Buscar
            </button>
            <button v-if="!isInvitado" @click="exportToExcel"
              class="px-6 py-2 bg-success text-neutral rounded-lg hover:bg-success/90 focus:outline-none focus:ring-2 focus:ring-success focus:ring-offset-2 transition-colors">
                Exportar a Excel
            </button>
            <button v-if="!isInvitado" @click="exportToExcelWithContracts"
              class="px-6 py-2 bg-info text-neutral rounded-lg hover:bg-info/90 focus:outline-none focus:ring-2 focus:ring-info focus:ring-offset-2 transition-colors">
                Exportar a Excel con Contratos
            </button>
          </div>
        </div>
      </div>
  
    <!-- Tabla de entidades -->
      <div class="w-[95%] mx-auto px-4 py-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">Entidades</h2>
          <button v-if="!isInvitado" @click="nuevaEntidad"
          class="px-4 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nueva Entidad
        </button>
      </div>
    <DataTable :columns="entidadesColumns" :items="itemsData" :actions="isInvitado ? [] : entidadesActions" :total-items="totalItems"
      :items-per-page="itemsPorPage" :current-page="currentPage" :is-loading="isLoading"
      @page-change="handlePageChange" @row-click="handleRowClick" />
    </div>

    <!-- Modal de Entidad -->
    <EntidadModal v-model="showModal" :entidad="selectedEntidad" :is-editing="isEditing" :is-viewing="isViewing"
      :is-submitting="savingEntidad" @submit="handleEntidadSubmit" />

    <!-- Modal de Previsualización de factura -->
    <div v-if="invoicePreviewHtml" class="fixed inset-0 z-[10001] flex items-center justify-center bg-black/60 p-4">
      <section class="flex max-h-[95vh] w-full max-w-6xl flex-col rounded-lg bg-white p-5 shadow-xl">
        <header class="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-semibold">Previsualización de factura</h2>
            <p class="text-sm text-gray-600">{{ invoicePreviewTitle }}</p>
          </div>
          <div class="flex gap-2">
            <button type="button" @click="printPreviewInvoice" class="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
              Imprimir
            </button>
            <button type="button" @click="invoicePreviewHtml = ''" class="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
              Cerrar
            </button>
          </div>
        </header>
        <p v-if="invoicePrintError" class="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">
          {{ invoicePrintError }}
        </p>
        <iframe
          :srcdoc="invoicePreviewHtml"
          title="Vista previa de la factura de la entidad"
          sandbox=""
          referrerpolicy="no-referrer"
          class="h-[75vh] w-full rounded border bg-white"
        />
      </section>
    </div>
    </div>
  </template>
  
  <script setup>
import SeoMeta from '@/components/SeoMeta.vue';
/* global process */
import { ref, computed, h, onMounted } from 'vue';
  import Navbar from "@/components/Navbar.vue";
  import DataTable from "@/components/DataTable.vue";
import EntidadModal from "@/components/EntidadModal.vue";
import MessageBanner from '@/components/MessageBanner.vue';
import ConfirmBanner from '@/components/ConfirmBanner.vue';
import * as XLSX from 'xlsx';
  
  // Variables reactivas para los elementos de búsqueda
const nombre = ref('');
const direccion = ref('');
const telefono = ref('');
const cuenta_bancaria = ref('');
const tipo_entidad = ref('');
const codigo_reo = ref('');
const codigo_nit = ref('');
const organismo = ref('');
const consecutivo = ref('');
  const showFilters = ref(false);
  
// Variables para el modal
const showModal = ref(false);
const selectedEntidad = ref({});
const isEditing = ref(false);
const isViewing = ref(false);
const savingEntidad = ref(false);

// Estado de previsualización de factura
const invoicePreviewHtml = ref('');
const invoicePreviewTitle = ref('');
const invoicePrintError = ref('');
const isPreviewingInvoice = ref(false);

// Estado de plantillas de factura por entidad (id_entidad -> boolean)
// Se usa para mostrar la acción "Previsualizar factura" únicamente si la
// entidad tiene su archivo public/factura-{id_entidad}.html disponible
// y con contenido de plantilla válido (no un fallback del SPA).
const entityTemplateExists = ref({});
const checkedEntityTemplates = new Set();

// Obtener la configuración
const config = useRuntimeConfig();


// Configuración de la tabla de Entidades
const entidadesColumns = [
  { key: 'consecutivo', label: 'Consecutivo' },
  { key: 'nombre', label: 'Nombre de la Entidad' },
  { key: 'organismo', label: 'Organismo' },
  { key: 'cuenta_bancaria', label: 'Cuenta Bancaria' },
  { key: 'tipo_entidad', label: 'Tipo de Entidad' },
  { key: 'codigo_reo', label: 'Reo' },
  { key: 'codigo_nit', label: 'Nit' }
];

// Variables para la paginación
const currentPage = ref(1);
const totalItems = ref(0); // Inicializamos en 0 hasta que carguemos los datos
const isLoading = ref(false); // Para manejar el estado de carga
const itemsPorPage = ref(20);
  
  // Datos de ejemplo para la tabla (simulando datos paginados)
const itemsData = ref([]);

// Computed: determinar si el usuario actual es Invitado
const isInvitado = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem('usuario') || 'null');
    const raw = u && (u.rol || u.role || (u.perfil && u.perfil.rol) || (u.profile && u.profile.role));
    return raw && String(raw).trim().toLowerCase() === 'invitado';
  } catch (e) {
    return false;
  }
});

// Verifica que exista la plantilla HTML de factura para una entidad.
//
// IMPORTANTE: los servidores SPA (Nuxt/Vite, Vue Router, etc.) devuelven
// 200 OK con el index.html de la app para CUALQUIER ruta .html inexistente
// (fallback de SPA). Ese index.html contiene `<script src="/_nuxt/...">`,
// `id="__nuxt"`, `createApp(`, etc. y puede contener las cadenas `{{entidad.`
// o `{{factura.` embebidas dentro del bundle de la propia app, por lo que
// NO basta con comprobar el status HTTP ni los marcadores de plantilla.
//
// Por eso se exige simultáneamente:
//   1. status OK y content-type text/html
//   2. Contiene marcadores de plantilla {{entidad. o {{factura.
//   3. NO contiene marcadores de shell SPA (__nuxt, id="app", createApp(,
//      window.__INITIAL_STATE__, <script src=".../_nuxt/..." />, etc.)
//   4. No hubo redirección (res.url con pathname distinto al solicitado)
//
// Se usa cache: 'no-store' para evitar respuestas cacheadas del fallback.
// El resultado se cachea por id_entidad en memoria (checkedEntityTemplates).
async function checkEntityTemplate(entityId) {
  const numericId = Number(entityId);
  if (!numericId) return false;
  if (checkedEntityTemplates.has(numericId)) {
    return entityTemplateExists.value[numericId] === true;
  }
  checkedEntityTemplates.add(numericId);

  let exists = false;
  try {
    const url = `/factura-${numericId}.html`;
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });

    if (res.ok) {
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        // Detecta redirección: si el pathname final no coincide con el solicitado
        // probablemente el servidor redirigió a /index.html o a /.
        let redirected = false;
        try {
          const requestedPath = new URL(url, window.location.origin).pathname;
          const finalPath = res.url ? new URL(res.url, window.location.origin).pathname : requestedPath;
          redirected = finalPath !== requestedPath;
        } catch {
          redirected = false;
        }

        if (!redirected) {
          const text = await res.text();

          // 1. Marcadores de plantilla de factura
          const hasInvoiceMarkers =
            text.includes('<!-- PACTUM_INVOICE_TEMPLATE_V1 -->') ||
            (text.includes('{{') &&
            (text.includes('{{entidad.') || text.includes('{{factura.')));

          // 2. Marcadores típicos de shell SPA (fallback de index.html)
          const looksLikeSPAShell =
            /__nuxt|__NUXT__|id=["']__nuxt["']|id=["']app["']|createApp\s*\(|window\.__INITIAL_STATE__|<script[^>]+src=["'][^"']*\/(?:_?nuxt|_?app|assets|chunks|entry)[^"']*["']/i
              .test(text);

          exists = hasInvoiceMarkers && !looksLikeSPAShell;
        }
      }
    }
  } catch (e) {
    exists = false;
  }

  entityTemplateExists.value = { ...entityTemplateExists.value, [numericId]: exists };
  return exists;
}

// Recorre la lista de entidades y verifica las plantillas pendientes.
async function checkTemplatesForEntities(entities) {
  if (!Array.isArray(entities)) return;
  const ids = new Set();
  for (const entity of entities) {
    const id = entity?.id_entidad;
    if (id && Number(id) > 0) ids.add(Number(id));
  }
  await Promise.all([...ids].map((id) => checkEntityTemplate(id)));
}

// Determina si se puede previsualizar la factura de una entidad:
// la entidad debe tener su plantilla public/factura-{id_entidad}.html
// verificada como plantilla de factura válida (no fallback SPA).
function canPreviewInvoice(entity) {
  if (!entity || typeof entity !== 'object') return false;
  const rawId = entity.id_entidad;
  if (rawId === null || rawId === undefined || rawId === '') return false;
  const numericId = Number(rawId);
  if (!Number.isFinite(numericId) || numericId <= 0) return false;
  return entityTemplateExists.value[numericId] === true;
}

// Función para cargar datos de la API
const fetchItems = async (page = 1, limit = 20, nombre = '', direccion = '', telefono = '', cuenta_bancaria = '', tipo_entidad = '', codigo_reo = '', codigo_nit = '', organismo = '', consecutivo = '') => {
  try {
    isLoading.value = true;

    // Obtener token de autentificación
    const token = localStorage.getItem('token');


    // Datos para el body
    const bodyData = {
      nombre: nombre,
      direccion: direccion,
      telefono: telefono,
      cuenta_bancaria: cuenta_bancaria,
      tipo_entidad: tipo_entidad,
      codigo_reo: codigo_reo,
      codigo_nit: codigo_nit,
      organismo: organismo,
      consecutivo: consecutivo
    };

    const response = await fetch(`${config.public.backendHost}/entidad/filter/${page}/${limit}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify(bodyData)
    });

    // Manejo de errores: 401 = sesión expirada (redirigir), 403 = permisos denegados
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => {
        navigateTo('/');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }

    const data = await response.json();

    // Actualizamos los datos y el total
    itemsData.value = data.data;
    totalItems.value = data.pagination.total;

    // Verificar plantillas de factura para las entidades de esta página.
    // La acción "Previsualizar factura" solo aparecerá cuando exista
    // public/factura-{id_entidad}.html con contenido de plantilla válido.
    checkTemplatesForEntities(itemsData.value);
  } catch (error) {
    console.error('Error al cargar las entidades:', error);
  } finally {
    isLoading.value = false;
  }
};

// Manejador de eventos para la paginación
const handlePageChange = (newPage) => {
  currentPage.value = newPage;
  fetchItems(newPage, itemsPorPage.value, nombre.value, direccion.value, telefono.value, cuenta_bancaria.value, tipo_entidad.value, codigo_reo.value, codigo_nit.value, organismo.value, consecutivo.value);
};

// Abrir modal en modo ver al hacer click en una fila
const handleRowClick = (item) => {
  selectedEntidad.value = item;
  isEditing.value = false;
  isViewing.value = true;
  showModal.value = true;
};

// Cargar datos cuando el componente se monte
onMounted(() => {
  fetchItems(1, itemsPorPage.value, nombre.value, direccion.value, telefono.value, cuenta_bancaria.value, tipo_entidad.value, codigo_reo.value, codigo_nit.value, organismo.value, consecutivo.value);
});

// Icono de ojo para previsualizar
const previewIcon = {
  render() {
    return h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      class: 'h-5 w-5',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z'
      }),
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
      })
    ]);
  }
};

const entidadesActions = [
    {
      name: 'Editar',
      icon: {
        render() {
          return h('svg', {
            xmlns: 'http://www.w3.org/2000/svg',
            class: 'h-5 w-5',
            fill: 'none',
            viewBox: '0 0 24 24',
            stroke: 'currentColor'
          }, [
            h('path', {
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'stroke-width': '2',
              d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
            })
          ])
        }
      },
  buttonClass: 'px-3 py-1 bg-accent text-neutral rounded-md hover:bg-accent/90',
      handler: (item) => {
      selectedEntidad.value = item;
      isEditing.value = true;
      isViewing.value = false;
      showModal.value = true;
      }
    },
    {
      name: 'Previsualizar factura',
      icon: previewIcon,
      buttonClass: 'px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700',
      // Se evalúa por fila en DataTable: el botón solo se renderiza cuando
      // la entidad tiene su plantilla public/factura-{id_entidad}.html
      // verificada como plantilla de factura válida (no fallback SPA).
      visible: (item) => canPreviewInvoice(item),
      handler: (item) => previewInvoice(item)
    },
    {
      name: 'Eliminar',
      icon: {
        render() {
          return h('svg', {
            xmlns: 'http://www.w3.org/2000/svg',
            class: 'h-5 w-5',
            fill: 'none',
            viewBox: '0 0 24 24',
            stroke: 'currentColor'
          }, [
            h('path', {
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'stroke-width': '2',
              d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
            })
          ])
        }
      },
  buttonClass: 'px-3 py-1 bg-danger text-neutral rounded-md hover:bg-danger/90',
      handler: (item) => {
      entidadAEliminar.value = item;
      showConfirmBanner.value = true;
    }
  }
];

const handleSearch = async () => {
  try {
    isLoading.value = true
    await fetchItems(1, itemsPorPage.value, nombre.value, direccion.value, telefono.value, cuenta_bancaria.value, tipo_entidad.value, codigo_reo.value, codigo_nit.value, organismo.value, consecutivo.value)
  } catch (error) {
    console.error('Error al buscar entidades:', error)
  } finally {
    isLoading.value = false
  }
}

// Función para manejar el envío del formulario del modal
const handleEntidadSubmit = async (formData) => {
  if (savingEntidad.value) return;
  savingEntidad.value = true;
  try {
    const token = localStorage.getItem('token');
    const url = isEditing.value
      ? `${config.public.backendHost}/entidad/UpdateEntidad/${selectedEntidad.value.id_entidad}`
      : `${config.public.backendHost}/entidad/CreateEntidad`;
    const payload = {
      nombre: formData.nombre,
      direccion: formData.direccion,
      telefono: formData.telefono,
      email: formData.email,
      consecutivo: formData.consecutivo,
      organismo: formData.organismo,
      cuenta_bancaria: formData.cuenta_bancaria,
      tipo_entidad: formData.tipo_entidad,
      codigo_reo: formData.codigo_reo,
      codigo_nit: formData.codigo_nit
    };

    const response = await fetch(url, {
      method: isEditing.value ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    // Si la respuesta es 401, redirigir a la página principal
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => {
        navigateTo('/');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }

    if (!response.ok) {
      let errorData = {};
      try {
        errorData = await response.json();
      } catch (error) {
        console.error('No se pudo leer el error devuelto por la API:', error);
      }
      const errorDescription = errorData.error || errorData.message ||
        (Object.keys(errorData).length ? JSON.stringify(errorData) : 'Ocurrió un error al guardar la entidad.');
      errorBanner.value = {
        title: `Error al guardar la entidad: ${response.status}`,
        description: errorDescription,
        type: 'error'
      };
      return;
    }

    errorBanner.value = {
      title: isEditing.value ? 'Entidad actualizada' : 'Entidad creada',
      description: `La entidad ${formData.nombre} se guardó con éxito.`,
      type: 'success'
    };
    showModal.value = false;
    await fetchItems(
      currentPage.value,
      itemsPorPage.value,
      nombre.value,
      direccion.value,
      telefono.value,
      cuenta_bancaria.value,
      tipo_entidad.value,
      codigo_reo.value,
      codigo_nit.value,
      organismo.value,
      consecutivo.value
    );
  } catch (error) {
    console.error('Error al guardar la entidad:', error);
    errorBanner.value = {
      title: 'Error al guardar la entidad',
      description: error.message || 'No se pudo completar la solicitud.',
      type: 'error'
    };
  } finally {
    savingEntidad.value = false;
  }
};

const nuevaEntidad = () => {
  selectedEntidad.value = {};
  isEditing.value = false;
  isViewing.value = false;
  showModal.value = true;
};

const errorBanner = ref(null);
const showConfirmBanner = ref(false);
const entidadAEliminar = ref(null);
const deleteIcon = {
  render() {
    return h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      class: 'h-6 w-6 text-neutral',
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
      })
    ])
  }
};

async function confirmDeleteEntidad() {
  showConfirmBanner.value = false;
  if (!entidadAEliminar.value) return;
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${config.public.backendHost}/entidad/DeleteEntidad/${entidadAEliminar.value.id_entidad}`, {
      method: 'DELETE',
      headers: {
        'Authorization': token,
        'Accept': 'application/json'
      }
    });
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => {
        navigateTo('/');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }
    if (!response.ok) {
      const errorData = await response.json();
      errorBanner.value = {
        title: `Error al eliminar: ${response.status}`,
        description: errorData.error || JSON.stringify(errorData),
        type: 'error'
      };
      return;
    }
    errorBanner.value = {
      title: 'Entidad eliminada',
      description: `La entidad ${entidadAEliminar.value.nombre} fue eliminada correctamente`,
      type: 'success'
    };
    await fetchItems(currentPage.value, itemsPorPage.value);
  } catch (error) {
    errorBanner.value = {
      title: 'Error',
      description: error.message,
      type: 'error'
    };
  } finally {
    entidadAEliminar.value = null;
  }
}

// ===== Utilidades para compilar la factura de previsualización =====

function escapeInvoiceHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInvoiceAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : '0.00';
}

// Convierte las imágenes locales referenciadas en la plantilla (ej. /aux-factura1.png)
// a data URLs para que puedan mostrarse dentro del iframe con sandbox="" y
// bajo la CSP restrictiva del compilador.
async function inlineTemplateImages(html) {
  if (!html) return html;

  const imgSrcRegex = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  const urls = new Set();
  let match;
  while ((match = imgSrcRegex.exec(html)) !== null) {
    const src = (match[1] || '').trim();
    if (!src || src.startsWith('data:') || src.startsWith('blob:')) continue;
    urls.add(src);
  }
  if (!urls.size) return html;

  const replacements = new Map();

  await Promise.all([...urls].map(async (src) => {
    try {
      const resolvedUrl = new URL(src, window.location.origin).href;
      const res = await fetch(resolvedUrl, { cache: 'force-cache' });
      if (!res.ok) {
        console.warn('No se pudo cargar la imagen de plantilla:', src, res.status);
        return;
      }
      const blob = await res.blob();
      if (!blob.type || !blob.type.startsWith('image/')) {
        console.warn('El recurso no es una imagen:', src, blob.type);
        return;
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
        reader.readAsDataURL(blob);
      });
      replacements.set(src, dataUrl);
    } catch (e) {
      console.warn('Error al incrustar imagen de plantilla:', src, e);
    }
  }));

  if (!replacements.size) return html;

  return html.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*["'])([^"']+)(["'][^>]*>)/gi,
    (full, pre, src, post) => {
      const trimmed = String(src || '').trim();
      return replacements.has(trimmed)
        ? `${pre}${replacements.get(trimmed)}${post}`
        : full;
    }
  );
}

// Compila la plantilla con una entrada de ejemplo (para previsualización).
function compilePreviewInvoice(template, entity) {
  const sampleDate = new Date();
  const sampleDateStr = sampleDate.toLocaleDateString('es-ES', { timeZone: 'UTC' });

  const invoiceEntries = [{
    producto: 'Producto de Ejemplo',
    codigo: 'PROD-001',
    unidad: 'U',
    cantidad: 1,
    costo_unitario: formatInvoiceAmount(100),
    costo_usd_unitario: formatInvoiceAmount(4),
    subtotal: formatInvoiceAmount(100),
    subtotal_usd: formatInvoiceAmount(4),
    nota: 'Entrada de ejemplo para previsualización de factura',
    fecha: sampleDateStr
  }];

  const total = 100;
  const totalUsd = 4;

  let generatedBy = {};
  try {
    const storedUser = JSON.parse(localStorage.getItem('usuario') || localStorage.getItem('user') || '{}');
    generatedBy = storedUser && typeof storedUser === 'object' ? storedUser : {};
  } catch (error) {
    console.error('No se pudieron leer los datos del usuario para la factura:', error);
  }

  const data = {
    entidad: {
      id_entidad: entity.id_entidad || '',
      nombre: entity.nombre || '',
      razon_social: entity.razon_social || entity.nombre || '',
      direccion: entity.direccion || '',
      domicilio: entity.direccion || '',
      telefono: entity.telefono || '',
      email: entity.email || '',
      organismo: entity.organismo || '',
      consecutivo: entity.consecutivo || '',
      tipo_entidad: entity.tipo_entidad || '',
      codigo_reo: entity.codigo_reo || '',
      codigo_reeup: entity.codigo_reo || '',
      codigo_nit: entity.codigo_nit || '',
      nit: entity.codigo_nit || '',
      cuenta_bancaria: entity.cuenta_bancaria || ''
    },
    generador: {
      id_usuario: generatedBy.id_usuario || '',
      nombre: generatedBy.nombre || generatedBy.nombre_usuario || '',
      nombre_usuario: generatedBy.nombre_usuario || '',
      cargo: generatedBy.cargo || '',
      rol: generatedBy.rol || generatedBy.role || ''
    },
    comprador: {
      nombre: 'CeniTorr S.R.L.',
      nie: '50004439780',
      direccion: 'Kilo 12, calle 5ta, #24, Sancti Spíritus, Cuba',
      telefono: '+53 5408 3778',
      email: 'companybrothers79@gmail.com',
      cuenta_bancaria: '1252700056795619',
      representante: 'Yander García Torres',
      cargo: 'Administrador'
    },
    factura: {
      numero: 'PREVIEW',
      fecha: sampleDateStr,
      nota: 'Previsualización de factura',
      concepto: 'Previsualización de factura',
      cantidad_entradas: invoiceEntries.length,
      subtotal: formatInvoiceAmount(total),
      subtotal_usd: formatInvoiceAmount(totalUsd),
      impuestos: formatInvoiceAmount(0),
      total: formatInvoiceAmount(total),
      total_usd: formatInvoiceAmount(totalUsd),
      moneda: 'CUP',
      entradas: invoiceEntries
    }
  };

  const renderPlaceholders = (html, context) => html.replace(/{{\s*([\w.]+)\s*}}/g, (_match, path) => {
    const value = path.split('.').reduce((current, key) => current?.[key], context);
    return value == null ? '' : escapeInvoiceHtml(value);
  });

  const withEntryRows = template.replace(
    /{{#each\s+factura\.entradas\s*}}([\s\S]*?){{\/each}}/gi,
    (_match, rowTemplate) => invoiceEntries.map((entry) => renderPlaceholders(rowTemplate, entry)).join('')
  );

  const populatedHtml = withEntryRows.replace(/{{\s*([\w.]+)\s*}}/g, (_match, path) => {
    const value = path.split('.').reduce((current, key) => current?.[key], data);
    return value == null ? '' : escapeInvoiceHtml(value);
  });

  const origin = (typeof window !== 'undefined' && window.location && window.location.origin)
    ? window.location.origin
    : '';
  const imageSources = ["'self'", 'data:', 'blob:', origin].filter(Boolean).join(' ');
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${imageSources}; style-src 'unsafe-inline'; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
  if (/<head(?:\s[^>]*)?>/i.test(populatedHtml)) {
    return populatedHtml.replace(/<head(?:\s[^>]*)?>/i, (head) => `${head}${policy}`);
  }
  if (/<html(?:\s[^>]*)?>/i.test(populatedHtml)) {
    return populatedHtml.replace(/<html(?:\s[^>]*)?>/i, (root) => `${root}<head>${policy}</head>`);
  }
  return `<!doctype html><html><head><meta charset="utf-8">${policy}</head><body>${populatedHtml}</body></html>`;
}

// Abre la previsualización de la factura de una entidad con una entrada de ejemplo.
async function previewInvoice(entity) {
  if (isPreviewingInvoice.value) return;

  // Guarda defensiva por si la acción se invoca sin plantilla disponible.
  if (!canPreviewInvoice(entity)) {
    errorBanner.value = {
      title: 'No se puede previsualizar la factura',
      description: `La entidad "${entity?.nombre || ''}" no tiene una plantilla de factura válida en public/factura-${entity?.id_entidad || '?'}.html.`,
      type: 'warning'
    };
    return;
  }

  isPreviewingInvoice.value = true;
  try {
    const entityId = Number(entity.id_entidad);
    const templateUrl = `/factura-${entityId}.html`;
    const templateResponse = await fetch(templateUrl, {
      headers: { Accept: 'text/html' },
      cache: 'no-store'
    });

    if (!templateResponse.ok) {
      throw new Error(`No se encontró la plantilla de factura en public${templateUrl} (${templateResponse.status}).`);
    }

    const template = await templateResponse.text();
    if (!template.trim()) {
      throw new Error(`La plantilla ${templateUrl} está vacía.`);
    }

    // Incrustar imágenes locales como data URLs para que se vean en el iframe
    const inlinedTemplate = await inlineTemplateImages(template);

    invoicePreviewHtml.value = compilePreviewInvoice(inlinedTemplate, entity);
    invoicePreviewTitle.value = `${entity.nombre || 'Entidad'} · Previsualización con entrada de ejemplo`;
    errorBanner.value = null;
  } catch (error) {
    console.error('Error al previsualizar la factura de la entidad:', error);
    errorBanner.value = {
      title: 'No se pudo previsualizar la factura',
      description: error.message || 'Verifica que la plantilla HTML exista en public.',
      type: 'error'
    };
  } finally {
    isPreviewingInvoice.value = false;
  }
}

function printPreviewInvoice() {
  invoicePrintError.value = '';
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    invoicePrintError.value = 'El navegador bloqueó la ventana de impresión. Permite ventanas emergentes e inténtalo de nuevo.';
    return;
  }

  printWindow.addEventListener('load', () => {
    printWindow.focus();
    printWindow.print();
  }, { once: true });
  printWindow.document.open();
  printWindow.document.write(invoicePreviewHtml.value);
  printWindow.document.close();
}

// Función para exportar a Excel
async function exportToExcel() {
  // Mostrar mensaje de consulta de datos
  errorBanner.value = {
    title: 'Consultando datos',
    description: 'Se están consultando los datos, la descarga comenzará en breve.',
    type: 'info'
  };

  try {
    // Obtener token de autentificación
    const token = localStorage.getItem('token');

    // Datos para el body
    const bodyData = {
      nombre: nombre.value,
      direccion: direccion.value,
      telefono: telefono.value,
      cuenta_bancaria: cuenta_bancaria.value,
      tipo_entidad: tipo_entidad.value,
      codigo_reo: codigo_reo.value,
      codigo_nit: codigo_nit.value,
      organismo: organismo.value,
      consecutivo: consecutivo.value
    };

    const response = await fetch(`${config.public.backendHost}/entidad/filter/1/${totalItems.value}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify(bodyData)
    });

    // Manejo de errores
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => {
        navigateTo('/');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }
    if (!response.ok) {
      const errorData = await response.json();
      errorBanner.value = {
        title: 'Error al consultar datos',
        description: errorData.error || 'Ocurrió un error al consultar los datos.',
        type: 'error'
      };
      return;
    }

    const data = await response.json();

    // Mapear los datos a las columnas requeridas en el orden especificado
    const exportData = data.data.map(item => ({
      Consecutivo: item.consecutivo,
      Nombre: item.nombre,
      Dirección: item.direccion,
      Organismo: item.organismo,
      'Cuenta Bancaria': item.cuenta_bancaria,
      'Tipo de Entidad': item.tipo_entidad,
      'Código REEUP': item.codigo_reo,
      'Código NIT': item.codigo_nit,
      Teléfono: item.telefono
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Entidades');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `entidades_${date}.xlsx`);

    // Limpiar el banner después de la exportación
    errorBanner.value = null;
  } catch (error) {
    console.error('Error al exportar a Excel:', error);
    errorBanner.value = {
      title: 'Error',
      description: 'Ocurrió un error al exportar los datos.',
      type: 'error'
    };
  }
}

// Función para exportar a Excel con contratos
async function exportToExcelWithContracts() {
  // Mostrar mensaje de consulta de datos
  errorBanner.value = {
    title: 'Consultando datos',
    description: 'Se están consultando los datos, la descarga comenzará en breve.',
    type: 'info'
  };

  try {
    // Obtener token de autentificación
    const token = localStorage.getItem('token');

    // Datos para el body
    const bodyData = {
      nombre: nombre.value,
      direccion: direccion.value,
      telefono: telefono.value,
      cuenta_bancaria: cuenta_bancaria.value,
      tipo_entidad: tipo_entidad.value,
      codigo_reo: codigo_reo.value,
      codigo_nit: codigo_nit.value,
      organismo: organismo.value,
      consecutivo: consecutivo.value
    };

    const response = await fetch(`${config.public.backendHost}/entidad/filter/1/${totalItems.value}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify(bodyData)
    });

    // Manejo de errores
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => {
        navigateTo('/');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }
    if (!response.ok) {
      const errorData = await response.json();
      errorBanner.value = {
        title: 'Error al consultar datos',
        description: errorData.error || 'Ocurrió un error al consultar los datos.',
        type: 'error'
      };
      return;
    }

    const data = await response.json();

    // Mapear los datos a las columnas requeridas, incluyendo contratos
    const exportData = [];
    data.data.forEach(entity => {
      if (entity.contratos && entity.contratos.length > 0) {
        entity.contratos.forEach(contract => {
          exportData.push({
            // Campos de entidad
            'Consecutivo Entidad': entity.consecutivo,
            'Nombre Entidad': entity.nombre,
            'Dirección Entidad': entity.direccion,
            'Organismo Entidad': entity.organismo,
            'Cuenta Bancaria Entidad': entity.cuenta_bancaria,
            'Tipo de Entidad': entity.tipo_entidad,
            'Código REEUP': entity.codigo_reo,
            'Código NIT': entity.codigo_nit,
            'Teléfono Entidad': entity.telefono,
            // Campos de contrato
            'Consecutivo Contrato': contract.num_consecutivo,
            'Fecha Inicio': contract.fecha_inicio,
            'Fecha Fin': contract.fecha_fin,
            'Tipo de Contrato': contract.tipoContrato?.nombre || '',
            'Cliente o Proveedor': contract.ClienteOProveedor,
            'Vigencia Facturas (Días)': contract.vigenciaFacturasDias,
            'Clasificación': contract.clasificacion,
            'Nota': contract.nota
          });
        });
      }
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Entidades con Contratos');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `entidades_contratos_${date}.xlsx`);

    // Limpiar el banner después de la exportación
    errorBanner.value = null;
  } catch (error) {
    console.error('Error al exportar a Excel con contratos:', error);
    errorBanner.value = {
      title: 'Error',
      description: 'Ocurrió un error al exportar los datos.',
      type: 'error'
    };
  }
}
  </script>
  
  <style scoped>
  /* Estilos adicionales si son necesarios */
  </style>