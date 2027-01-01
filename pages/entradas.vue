<template>
  <div class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
    <SeoMeta title="Entradas - Pactum" description="Lista y gestión de entradas de productos." canonical="/entradas" />
    <Navbar />
    <div v-if="errorBanner"
      class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 pointer-events-none">
      <MessageBanner :title="errorBanner.title" :description="errorBanner.description" :type="errorBanner.type"
        @close="errorBanner = null" class="pointer-events-auto" />
    </div>
    <div v-if="showConfirmBanner" class="fixed top-24 left-1/2 transform -translate-x-1/2 z-[10000] w-full max-w-md px-4 pointer-events-auto">
      <ConfirmBanner
        :title="'¿Eliminar esta lista completa de entradas?'"
        :description="'Se eliminarán todas las entradas agrupadas en esta lista. Esta acción no se puede deshacer.'"
        :icon="deleteIcon"
        type="warning"
        @confirm="confirmDeleteEntradaLista"
        @close="showConfirmBanner = false"
      />
    </div>
    <!-- Barra de búsqueda y filtros -->
    <div class="w-[95%] mx-auto px-4 py-4 md:py-4 mt-20 md:mt-0">
      <div class="bg-white rounded-lg shadow-md p-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Producto por código</label>
            <SelectSearchAPI
              v-model="id_producto"
              endpoint="/Producto/filterProductos/1/10"
              method="POST"
              search-key="codigo"
              label-key="codigo"
              value-key="id_producto"
              placeholder="Buscar producto por código..."
            />
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Contrato por número consecutivo</label>
            <SelectSearch
              v-model="id_contrato"
              :options="contratos"
              labelKey="displayLabel"
              valueKey="id_contrato"
              placeholder="Buscar contrato..."
            />
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Cantidad mínima</label>
            <input type="number" v-model.number="cantidad_min" placeholder="Cantidad min..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Cantidad máxima</label>
            <input type="number" v-model.number="cantidad_max" placeholder="Cantidad max..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Costo mínimo</label>
            <input type="number" v-model.number="costo_min" step="any" placeholder="Costo min..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Costo máximo</label>
            <input type="number" v-model.number="costo_max" step="any" placeholder="Costo max..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
          <div class="w-full md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Nota</label>
            <input type="text" v-model="nota" placeholder="Nota..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha desde</label>
            <input type="date" v-model="fecha_desde"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha hasta</label>
            <input type="date" v-model="fecha_hasta"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch">
          </div>
        </div>
        <div class="flex justify-end mt-4 gap-2 flex-wrap">
          <button @click="handleSearch"
            class="px-6 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-colors">
            Buscar
          </button>
          <button v-if="!isInvitado" @click="exportToExcel"
            class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12h2v2H7v-2zM11 12h2v2h-2v-2zM15 12h2v2h-2v-2z" />
            </svg>
            Exportar a Excel
          </button>
        </div>
      </div>
    </div>
    <!-- Listas agrupadas de entradas -->
    <div class="w-[95%] mx-auto px-4 py-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">Entradas</h2>
        <button v-if="!isInvitado" @click="nuevaEntrada"
          class="px-4 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nueva Entrada
        </button>
      </div>
      <p v-if="isLoading" class="rounded-lg bg-white p-6 text-center text-gray-600 shadow">Cargando listas de entradas...</p>
      <p v-else-if="!itemsData.length" class="rounded-lg bg-white p-6 text-center text-gray-600 shadow">No hay listas de entradas para mostrar.</p>
      <div v-else class="space-y-5">
        <article
          v-for="entradaLista in itemsData"
          :key="entradaLista.id_entrada_lista"
          class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
        >
          <header class="flex flex-col gap-4 border-b border-gray-200 bg-gray-50 p-4 md:flex-row md:items-start md:justify-between">
            <div class="space-y-1">
              <h3 class="text-lg font-semibold text-gray-900">
                EntradaLista #{{ entradaLista.id_entrada_lista }}
              </h3>
              <p class="text-sm text-gray-700">
                <span class="font-medium">Entidad:</span>
                {{ entradaLista.entidad?.nombre || 'Sin entidad asociada' }}
              </p>
              <p class="text-sm text-gray-700">
                <span class="font-medium">Nota:</span>
                {{ entradaLista.nota || 'Sin nota' }}
              </p>
              <p class="text-xs text-gray-500">
                Creada: {{ entradaLista.createdAt ? new Date(entradaLista.createdAt).toLocaleString('es-ES') : 'N/A' }}
              </p>
            </div>
            <div v-if="!isInvitado" class="flex shrink-0 flex-wrap gap-2">
              <button
                v-if="canGenerateInvoice(entradaLista)"
                type="button"
                class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-50"
                :disabled="isGeneratingEntryInvoice"
                title="Generar factura con todas las entradas de la lista"
                @click="generateEntryInvoice(entradaLista)"
              >
                {{ isGeneratingEntryInvoice ? 'Generando factura...' : 'Generar factura' }}
              </button>
              <button
                type="button"
                class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                title="Eliminar la lista completa"
                @click="eliminarEntradaLista(entradaLista)"
              >
                Eliminar lista completa
              </button>
            </div>
          </header>

          <div class="overflow-x-auto p-4">
            <table class="min-w-full divide-y divide-gray-200 text-sm">
              <thead>
                <tr class="text-left text-xs uppercase tracking-wide text-gray-500">
                  <th class="px-3 py-2">Producto</th>
                  <th class="px-3 py-2">Código</th>
                  <th class="px-3 py-2">Unidad</th>
                  <th class="px-3 py-2 text-right">Cantidad</th>
                  <th class="px-3 py-2 text-right">Costo CUP</th>
                  <th class="px-3 py-2 text-right">Costo USD</th>
                  <th class="px-3 py-2 text-right">Total CUP</th>
                  <th class="px-3 py-2">Fecha</th>
                  <th v-if="!isInvitado" class="px-3 py-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="entrada in entradaLista.entradas || []" :key="entrada.id_entrada" class="text-gray-700">
                  <td class="px-3 py-3 font-medium text-gray-900">{{ entrada.producto?.nombre || 'Producto' }}</td>
                  <td class="px-3 py-3">{{ entrada.producto?.codigo || '' }}</td>
                  <td class="px-3 py-3">{{ entrada.producto?.unidadMedida || '' }}</td>
                  <td class="px-3 py-3 text-right">{{ entrada.cantidadEntrada }}</td>
                  <td class="px-3 py-3 text-right">{{ formatEntryCost(entrada.costo ?? entrada.producto?.costo) }}</td>
                  <td class="px-3 py-3 text-right">{{ formatEntryCost(entrada.costo_usd ?? entrada.producto?.costo_usd) }}</td>
                  <td class="px-3 py-3 text-right font-medium">{{ formatEntryCost(Number(entrada.cantidadEntrada || 0) * Number(entrada.costo ?? entrada.producto?.costo ?? 0)) }}</td>
                  <td class="px-3 py-3">{{ entrada.fecha ? entrada.fecha.substring(0, 10) : '' }}</td>
                  <td v-if="!isInvitado" class="px-3 py-3">
                    <div class="flex justify-end gap-2">
                      <button
                        type="button"
                        class="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-100"
                        @click="abrirModalEntrada(entrada)"
                      >
                        Ver
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!entradaLista.entradas?.length">
                  <td :colspan="isInvitado ? 8 : 9" class="px-3 py-5 text-center text-gray-500">
                    Esta lista no contiene entradas.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <div v-if="totalPages > 1" class="mt-5 flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
        <p class="text-sm text-gray-600">Página {{ currentPage }} de {{ totalPages }} · {{ totalItems }} listas</p>
        <div class="flex gap-2">
          <button
            type="button"
            class="rounded border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="currentPage <= 1 || isLoading"
            @click="handlePageChange(currentPage - 1)"
          >
            Anterior
          </button>
          <button
            type="button"
            class="rounded border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="currentPage >= totalPages || isLoading"
            @click="handlePageChange(currentPage + 1)"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
    <!-- Modal de Entrada -->
    <EntradaModal
      v-model="showModal"
      :entrada="selectedEntrada"
      :is-viewing="isViewing"
      :submitHandler="createEntrada"
      @success="onEntradaSuccess"
    />
    <div v-if="invoicePreviewHtml" class="fixed inset-0 z-[10001] flex items-center justify-center bg-black/60 p-4">
      <section class="flex max-h-[95vh] w-full max-w-6xl flex-col rounded-lg bg-white p-5 shadow-xl">
        <header class="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-semibold">Factura de entrada</h2>
            <p class="text-sm text-gray-600">{{ invoicePreviewTitle }}</p>
          </div>
          <div class="flex gap-2">
            <button type="button" @click="printEntryInvoice" class="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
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
          title="Vista previa de la factura de entrada"
          sandbox=""
          referrerpolicy="no-referrer"
          class="h-[75vh] w-full rounded border bg-white"
        />
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, h, onMounted, computed } from 'vue';
import Navbar from "@/components/Navbar.vue";
import SeoMeta from '@/components/SeoMeta.vue';
import MessageBanner from '@/components/MessageBanner.vue';
import SelectSearch from '@/components/SelectSearch.vue';
import SelectSearchAPI from '@/components/SelectSearchAPI.vue';
import ConfirmBanner from '@/components/ConfirmBanner.vue';
import EntradaModal from '../components/EntradaModal.vue';
import * as XLSX from 'xlsx';

// Variables de filtros
const id_producto = ref('');
const id_contrato = ref('');
const cantidad_min = ref('');
const cantidad_max = ref('');
const costo_min = ref('');
const costo_max = ref('');
const nota = ref('');
const fecha_desde = ref('');
const fecha_hasta = ref('');

// Variables para contratos
const contratos = ref([]);

// Modal y estado
const showModal = ref(false);
const selectedEntrada = ref({});
const isViewing = ref(false);
const invoicePreviewHtml = ref('');
const invoicePreviewTitle = ref('');
const invoicePrintError = ref('');
const isGeneratingEntryInvoice = ref(false);

// Estado de plantillas de factura por entidad (id_entidad -> boolean)
// Se usa para ocultar el botón "Generar factura" si la entidad no tiene
// su archivo public/factura-{id_entidad}.html disponible.
const entityTemplateExists = ref({});
const checkedEntityTemplates = new Set();

// Variables para confirmación de eliminación
const showConfirmBanner = ref(false);
const entradaListaAEliminar = ref(null);

// Paginación y datos
const currentPage = ref(1);
const totalItems = ref(0);
const totalPages = ref(1);
const isLoading = ref(false);
const itemsPorPage = ref(20);
const itemsData = ref([]);

// Banners de error
const errorBanner = ref(null);

const config = useRuntimeConfig();

// Computed: determinar si el usuario actual es Invitado
const isInvitado = computed(() => {
  try {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) return false;
    const usuario = JSON.parse(usuarioStr);
    const rawRole = usuario && (usuario.rol || usuario.role || (usuario.perfil && usuario.perfil.rol) || (usuario.profile && usuario.profile.role)) ? (usuario.rol || usuario.role || (usuario.perfil && usuario.perfil.rol) || (usuario.profile && usuario.profile.role)) : null;
    if (!rawRole) return false;
    return String(rawRole).trim().toLowerCase() === 'invitado';
  } catch (e) {
    return false;
  }
});

// Acciones de la tabla (solo ver)
const deleteIcon = {
  render() {
    return h('svg', { xmlns: 'http://www.w3.org/2000/svg', class: 'h-5 w-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' })
    ]);
  }
};

const entradasActions = [
  {
    name: 'Generar factura',
    icon: {
      render() {
        return h('svg', { xmlns: 'http://www.w3.org/2000/svg', class: 'h-5 w-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
          h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' })
        ]);
      }
    },
    handler: generateEntryInvoice,
    iconOnly: false,
    buttonClass: 'px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700',
    visible: (item) => canGenerateInvoice(item)
  },
  {
    name: 'Eliminar',
    icon: deleteIcon,
    handler: eliminarEntradaLista,
    iconOnly: false,
    buttonClass: 'px-3 py-1 bg-danger text-neutral rounded-md hover:bg-danger/90',
    visible: () => true
  }
];

// Función para cargar contratos
async function fetchContratos() {
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${config.public.backendHost}/contrato`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Accept': 'application/json'
      }
    });
    const data = await res.json();
    contratos.value = Array.isArray(data.data) ? data.data.map(contrato => ({
      ...contrato,
      displayLabel: `${contrato.num_consecutivo} - ${contrato.entidad?.nombre || ''} - ${contrato.tipoContrato?.nombre || ''}`
    })) : [];
  } catch (error) {
    console.error('Error al cargar contratos:', error);
  }
}

// Verifica que exista la plantilla HTML de factura para una entidad.
// Los servidores SPA devuelven 200 OK con el index.html de la app para
// cualquier ruta inexistente (fallback SPA). Por eso se inspecciona el
// contenido y se rechaza el shell SPA. El resultado se cachea por id_entidad.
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
          const hasInvoiceMarkers =
            text.includes('<!-- PACTUM_INVOICE_TEMPLATE_V1 -->') ||
            (text.includes('{{') && (text.includes('{{entidad.') || text.includes('{{factura.')));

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

// Recorre una lista de EntradaLista y verifica las plantillas de todas las
// entidades relacionadas que aún no hayan sido comprobadas.
async function checkTemplatesForEntries(entradaLists) {
  if (!Array.isArray(entradaLists)) return;
  const ids = new Set();
  for (const list of entradaLists) {
    const id = getRelatedEntityId(list);
    if (id && Number(id) > 0) ids.add(Number(id));
  }
  await Promise.all([...ids].map((id) => checkEntityTemplate(id)));
}

// Determina si se puede generar la factura de una EntradaLista:
// 1) La lista debe estar relacionada a una entidad.
// 2) La entidad debe tener su plantilla public/factura-{id_entidad}.html válida.
function canGenerateInvoice(entradaLista) {
  const id = getRelatedEntityId(entradaLista);
  if (!id) return false;
  return entityTemplateExists.value[Number(id)] === true;
}

// Función principal para obtener entradas
async function fetchEntradas(page = 1) {
  const token = localStorage.getItem('token');

  if (!token) {
    navigateTo('/');
    return;
  }

  try {
    isLoading.value = true;
    const body = {
      nota: nota.value || '',
      fecha_desde: fecha_desde.value || '',
      fecha_hasta: fecha_hasta.value || ''
    };

    // Solo incluir id_producto si el usuario ha seleccionado un valor
    if (id_producto.value !== '') {
      body.id_producto = id_producto.value;
    }

    // Solo incluir id_contrato si el usuario ha seleccionado un valor
    if (id_contrato.value !== '') {
      body.id_contrato = id_contrato.value;
    }

    // Solo incluir cantidadEntrada si el usuario ha digitado algún valor
    if (cantidad_min.value !== '' || cantidad_max.value !== '') {
      body.cantidadEntrada = {
        min: cantidad_min.value || 0,
        max: cantidad_max.value || 0
      };
    }

    // Solo incluir costo si el usuario ha digitado algún valor
    if (costo_min.value !== '' || costo_max.value !== '') {
      body.costo = {
        min: costo_min.value || 0,
        max: costo_max.value || 0
      };
    }
    const res = await fetch(`${config.public.backendHost}/EntradaLista/filter/${page}/${itemsPorPage.value}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify(body)
    });

    // Manejo de errores: 401 = sesión expirada (redirigir), 403 = permisos denegados
    if (res.status === 401) {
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
    if (res.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }

    const data = await res.json();
    itemsData.value = Array.isArray(data.data) ? data.data : [];
    totalItems.value = data.pagination?.total || 0;
    totalPages.value = data.pagination?.totalPages || 1;
    currentPage.value = data.pagination?.currentPage || 1;

    // Verificar plantillas de factura para las entidades de esta página.
    // El botón "Generar factura" solo aparecerá cuando la verificación confirme
    // que existe public/factura-{id_entidad}.html válida.
    checkTemplatesForEntries(itemsData.value);
  } catch (err) {
    errorBanner.value = { title: 'Error', description: 'No se pudieron cargar las entradas', type: 'error' };
  } finally {
    isLoading.value = false;
  }
}

function flattenEntradaLists(entradaLists) {
  if (!Array.isArray(entradaLists)) return [];
  return entradaLists.flatMap((entradaLista) => {
    if (!Array.isArray(entradaLista?.entradas)) return [entradaLista];
    return entradaLista.entradas.map((entrada) => ({
      ...entrada,
      nota: entrada.nota || entradaLista.nota || '',
      id_entidad: entradaLista.id_entidad ?? entrada.id_entidad ?? null,
      entidad: entradaLista.entidad || entrada.entidad || null,
      id_entrada_lista: entradaLista.id_entrada_lista ?? entrada.id_entrada_lista ?? null,
      entradaLista: {
        id_entrada_lista: entradaLista.id_entrada_lista,
        id_entidad: entradaLista.id_entidad,
        nota: entradaLista.nota,
        createdAt: entradaLista.createdAt,
        updatedAt: entradaLista.updatedAt,
        entidad: entradaLista.entidad
      }
    }));
  });
}

function formatEntryCost(value) {
  const cost = Number(value);
  return Number.isFinite(cost) ? cost.toFixed(5) : '0.00000';
}

function formatInvoiceAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : '0.00';
}

// Funciones del modal
function abrirModalEntrada(item) {
  selectedEntrada.value = { ...item };
  isViewing.value = true;
  showModal.value = true;
}

function nuevaEntrada() {
  selectedEntrada.value = {};
  isViewing.value = false;
  showModal.value = true;
}

function eliminarEntradaLista(entradaLista) {
  entradaListaAEliminar.value = entradaLista;
  showConfirmBanner.value = true;
}

async function confirmDeleteEntradaLista() {
  if (!entradaListaAEliminar.value?.id_entrada_lista) return;
  
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${config.public.backendHost}/EntradaLista/deleteEntradaLista/${entradaListaAEliminar.value.id_entrada_lista}`, {
      method: 'DELETE',
      headers: { 'Authorization': token, 'Accept': 'application/json' }
    });
    
    if (res.status === 401) {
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
    if (res.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
        type: 'error'
      };
      return;
    }
    
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = Array.isArray(err.errors) ? err.errors.join('\n') : (err.error || 'No se pudo eliminar la lista de entradas');
      errorBanner.value = { title: 'Error', description: msg, type: 'error' };
      return;
    }
    
    errorBanner.value = { title: 'Lista eliminada', description: 'La lista y sus entradas se eliminaron correctamente.', type: 'success' };
    await fetchEntradas(currentPage.value);
  } catch (e) {
    errorBanner.value = { title: 'Error', description: 'Ocurrió un error al eliminar la lista de entradas.', type: 'error' };
  } finally {
    showConfirmBanner.value = false;
    entradaListaAEliminar.value = null;
  }
}

async function createEntrada(payload) {
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${config.public.backendHost}/EntradaLista/createEntradaLista`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': token, 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.status === 401) {
      errorBanner.value = { title: 'Sesión Expirada', description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.', type: 'warning' };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => { navigateTo('/'); }, 3000);
      throw new Error('Sesión Expirada');
    }
    if (res.status === 403) {
      errorBanner.value = { title: 'Acceso Denegado', description: 'No tienes permisos para realizar esta acción o acceder a esta información.', type: 'error' };
      throw new Error('Acceso Denegado');
    }

    // Intentar parsear cuerpo de respuesta (si existe) para mostrar errores detallados
    let responseData = null;
    try { responseData = await res.json(); } catch (e) { responseData = null; }

    if (!res.ok) {
      let errorMessage = 'Error desconocido';
      if (responseData && responseData.errors && Array.isArray(responseData.errors)) {
        errorMessage = responseData.errors.join('\n• ');
      } else if (responseData && typeof responseData.error === 'string') {
        errorMessage = responseData.error;
      } else if (responseData && (responseData.message || responseData.description)) {
        errorMessage = responseData.message || responseData.description;
      } else if (responseData) {
        errorMessage = JSON.stringify(responseData);
      }
      errorBanner.value = { title: `Error ${res.status}`, description: errorMessage, type: 'error' };
      throw new Error(errorMessage);
    }

    const created = responseData?.data ?? responseData;
    return created || payload;
  } catch (e) {
    console.error('Error en createEntrada:', e);
    throw e;
  }
}

function getRelatedEntity(entry) {
  return entry.entidad ||
    entry.contrato?.entidad ||
    entry.factura?.contrato?.entidad ||
    entry.factura?.entidad ||
    entry.entradaLista?.entidad ||
    entry.entrada_lista?.entidad ||
    entry.listaEntrada?.entidad ||
    entry.lista_entrada?.entidad ||
    entry.lista?.entidad ||
    null;
}

function getRelatedEntityId(entry) {
  const entity = getRelatedEntity(entry);
  const ids = [
    entry.id_entidad,
    entity?.id_entidad,
    entry.contrato?.id_entidad,
    entry.factura?.contrato?.id_entidad,
    entry.factura?.id_entidad,
    entry.entradaLista?.id_entidad,
    entry.entrada_lista?.id_entidad,
    entry.listaEntrada?.id_entidad,
    entry.lista_entrada?.id_entidad,
    entry.lista?.id_entidad
  ];
  return ids.find((id) => id !== null && id !== undefined && id !== '' && Number(id) > 0) || null;
}

function getEntityFromResponse(responseData) {
  return responseData?.data?.entidad ||
    responseData?.entidad ||
    responseData?.data ||
    responseData;
}

function escapeInvoiceHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Consume GET /config/json. Se llama antes de compilar la factura.
async function fetchInvoiceConfig(token) {
  const res = await fetch(`${config.public.backendHost}/config/json`, {
    method: 'GET',
    headers: {
      Authorization: token,
      Accept: 'application/json'
    }
  });

  if (res.status === 401) {
    errorBanner.value = {
      title: 'Sesión Expirada',
      description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
      type: 'warning'
    };
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setTimeout(() => navigateTo('/'), 3000);
    throw new Error('Sesión Expirada');
  }
  if (res.status === 403) {
    errorBanner.value = {
      title: 'Acceso Denegado',
      description: 'No tienes permisos para realizar esta acción o acceder a esta información.',
      type: 'error'
    };
    throw new Error('Acceso Denegado');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || err.message || `No se pudo cargar la configuración de facturación (${res.status}).`);
  }

  const data = await res.json().catch(() => ({}));
  return data && typeof data === 'object' ? data : {};
}

function compileEntryInvoice(template, entradaLista, entries, entity, configData) {
  const valorDivisionRaw = Number(configData?.valor_division);
  const hasValorDivision = Number.isFinite(valorDivisionRaw) && valorDivisionRaw > 0;
  const valorDivision = hasValorDivision ? valorDivisionRaw : 0;

  const productosConfig = Array.isArray(configData?.productos) ? configData.productos : [];
  const productById = new Map(
    productosConfig.map((p) => [Number(p.id_producto), p])
  );

  const invoiceEntries = entries.map((entry) => {
    const quantity = Number(entry.cantidadEntrada) || 0;
    const unitCost = Number(entry.costo ?? entry.producto?.costo) || 0;

    // costo_usd explícito si existe; si no, se deriva de costo / valor_division
    const explicitUsd = entry.costo_usd ?? entry.producto?.costo_usd;
    let unitCostUsd = 0;
    if (explicitUsd !== null && explicitUsd !== undefined && explicitUsd !== '') {
      unitCostUsd = Number(explicitUsd) || 0;
    } else if (hasValorDivision) {
      unitCostUsd = unitCost / valorDivision;
    }

    const date = entry.fecha ? new Date(entry.fecha) : null;
    const subtotal = quantity * unitCost;
    const subtotalUsd = quantity * unitCostUsd;

    const productId = entry.producto?.id_producto ?? entry.id_producto;
    const productFromConfig = productById.get(Number(productId));
    const productName = entry.producto?.nombre || productFromConfig?.nombre || '';

    return {
      producto: productName,
      codigo: entry.producto?.codigo || '',
      unidad: entry.producto?.unidadMedida || '',
      cantidad: quantity,
      costo_unitario: formatInvoiceAmount(unitCost),
      costo_usd_unitario: formatInvoiceAmount(unitCostUsd),
      subtotal: formatInvoiceAmount(subtotal),
      subtotal_usd: formatInvoiceAmount(subtotalUsd),
      nota: entry.nota || entradaLista.nota || '',
      fecha: date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('es-ES', { timeZone: 'UTC' }) : ''
    };
  });

  const total = invoiceEntries.reduce((sum, entry) => sum + Number(entry.subtotal), 0);
  const totalUsd = invoiceEntries.reduce((sum, entry) => sum + Number(entry.subtotal_usd), 0);
  const invoiceDate = entries[0]?.fecha || entradaLista.createdAt;
  const date = invoiceDate ? new Date(invoiceDate) : null;

  let generatedBy = {};
  try {
    const storedUser = JSON.parse(localStorage.getItem('usuario') || localStorage.getItem('user') || '{}');
    generatedBy = storedUser && typeof storedUser === 'object' ? storedUser : {};
  } catch (error) {
    console.error('No se pudieron leer los datos del usuario para la factura:', error);
  }

  // Comprador dinámico desde /config/json -> datos_facturacion
  const billing = configData?.datos_facturacion || {};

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
      nombre: billing.nombre || '',
      nie: billing.nie || '',
      direccion: billing.direccion || '',
      telefono: billing.telefono || '',
      email: billing.email || '',
      cuenta_bancaria: billing.cuenta_bancaria || '',
      representante: billing.representante || '',
      cargo: billing.cargo || ''
    },
    config: {
      valor_division: hasValorDivision ? valorDivision : '',
      productos: productosConfig,
      datos_facturacion: billing
    },
    factura: {
      numero: entradaLista.id_entrada_lista || '',
      fecha: date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('es-ES', { timeZone: 'UTC' }) : '',
      nota: entradaLista.nota || '',
      concepto: entradaLista.nota || '',
      cantidad_entradas: invoiceEntries.length,
      subtotal: formatInvoiceAmount(total),
      subtotal_usd: formatInvoiceAmount(totalUsd),
      impuestos: formatInvoiceAmount(0),
      total: formatInvoiceAmount(total),
      total_usd: formatInvoiceAmount(totalUsd),
      moneda: configData?.moneda || 'CUP',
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

  const imageSources = ['data:', 'blob:'].join(' ');
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${imageSources}; style-src 'unsafe-inline'; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
  if (/<head(?:\s[^>]*)?>/i.test(populatedHtml)) {
    return populatedHtml.replace(/<head(?:\s[^>]*)?>/i, (head) => `${head}${policy}`);
  }
  if (/<html(?:\s[^>]*)?>/i.test(populatedHtml)) {
    return populatedHtml.replace(/<html(?:\s[^>]*)?>/i, (root) => `${root}<head>${policy}</head>`);
  }
  return `<!doctype html><html><head><meta charset="utf-8">${policy}</head><body>${populatedHtml}</body></html>`;
}

async function generateEntryInvoice(entradaLista) {
  if (isGeneratingEntryInvoice.value) return;

  // Guarda defensiva: aunque el botón ya no se renderiza si no hay plantilla,
  // esta comprobación evita llamadas accidentales desde fuera de la UI.
  if (!canGenerateInvoice(entradaLista)) {
    errorBanner.value = {
      title: 'No se puede generar la factura',
      description: 'La entidad relacionada no tiene una plantilla de factura disponible.',
      type: 'warning'
    };
    return;
  }

  const entityId = getRelatedEntityId(entradaLista);
  if (!entityId) {
    errorBanner.value = {
      title: 'No se puede generar la factura',
      description: 'La lista no tiene una entidad relacionada.',
      type: 'warning'
    };
    return;
  }

  if (!Array.isArray(entradaLista.entradas) || !entradaLista.entradas.length) {
    errorBanner.value = {
      title: 'No se puede generar la factura',
      description: 'La lista no contiene entradas para incluir.',
      type: 'warning'
    };
    return;
  }

  isGeneratingEntryInvoice.value = true;
  try {
    const token = localStorage.getItem('token');

    // 0. Consumir GET /config/json antes de generar la factura
    const invoiceConfig = await fetchInvoiceConfig(token);

    // 1. Consumir GET /entidad
    const entityResponse = await fetch(`${config.public.backendHost}/entidad`, {
      headers: {
        Authorization: token,
        Accept: 'application/json'
      }
    });

    if (entityResponse.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setTimeout(() => navigateTo('/'), 3000);
      return;
    }

    if (!entityResponse.ok) {
      const errorData = await entityResponse.json().catch(() => ({}));
      throw new Error(errorData?.error || errorData?.message || `No se pudieron cargar las entidades (${entityResponse.status}).`);
    }

    const entitiesData = await entityResponse.json();
    const entitiesList = Array.isArray(entitiesData?.data)
      ? entitiesData.data
      : (Array.isArray(entitiesData) ? entitiesData : []);

    // 2. Buscar la entidad correspondiente a la entrada
    let entity = entitiesList.find((item) => Number(item.id_entidad) === Number(entityId));

    if (!entity) {
      const fallbackEntity = getRelatedEntity(entradaLista);
      if (fallbackEntity && Number(fallbackEntity.id_entidad) === Number(entityId)) {
        entity = fallbackEntity;
      }
    }

    if (!entity || typeof entity !== 'object') {
      throw new Error(`No se encontró la entidad con ID ${entityId} en la respuesta de /entidad.`);
    }

    // 3. Cargar la plantilla HTML desde public/factura-{id_entidad}.html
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

    // 4. Compilar la factura con los datos de configuración
    invoicePreviewHtml.value = compileEntryInvoice(template, entradaLista, entradaLista.entradas, entity, invoiceConfig);
    invoicePreviewTitle.value = `${entity.nombre || 'Entidad'} · EntradaLista #${entradaLista.id_entrada_lista}`;
    errorBanner.value = null;
  } catch (error) {
    console.error('Error al generar la factura de entrada:', error);
    if (error?.message === 'Sesión Expirada' || error?.message === 'Acceso Denegado') {
      return;
    }
    errorBanner.value = {
      title: 'No se pudo generar la factura',
      description: error.message || 'Verifica que la entidad tenga su plantilla HTML en public.',
      type: 'error'
    };
  } finally {
    isGeneratingEntryInvoice.value = false;
  }
}

function printEntryInvoice() {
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

// Maneja el evento `success` emitido por el modal: mostrar banner y recargar lista
async function onEntradaSuccess(payload) {
  try {
    errorBanner.value = { title: payload?.title || 'Entrada creada', description: payload?.description || '', type: 'success' };
    // reset modal state
    showModal.value = false;
    selectedEntrada.value = {};
    isViewing.value = false;
    await fetchEntradas(currentPage.value);
  } catch (e) {
    console.error(e);
  }
}

// Funciones de búsqueda y paginación
const handleSearch = async () => {
  try {
    isLoading.value = true;
    await fetchEntradas(1);
  } catch (error) {
    console.error('Error al buscar entradas:', error);
  } finally {
    isLoading.value = false;
  }
};

function handlePageChange(page) {
  fetchEntradas(page);
}

// Función de exportación
async function exportToExcel() {
  // Mostrar mensaje de consulta de datos
  errorBanner.value = {
    title: 'Consultando datos',
    description: 'Se están consultando los datos, la descarga comenzará en breve.',
    type: 'info'
  };

  try {
    const token = localStorage.getItem('token');

    const bodyData = {
      nota: nota.value || '',
      fecha_desde: fecha_desde.value || '',
      fecha_hasta: fecha_hasta.value || ''
    };

    // Solo incluir id_producto si el usuario ha seleccionado un valor
    if (id_producto.value !== '') {
      bodyData.id_producto = id_producto.value;
    }

    // Solo incluir id_contrato si el usuario ha seleccionado un valor
    if (id_contrato.value !== '') {
      bodyData.id_contrato = id_contrato.value;
    }

    // Solo incluir cantidadEntrada si el usuario ha digitado algún valor
    if (cantidad_min.value !== '' || cantidad_max.value !== '') {
      bodyData.cantidadEntrada = {
        min: cantidad_min.value || 0,
        max: cantidad_max.value || 0
      };
    }

    // Solo incluir costo si el usuario ha digitado algún valor
    if (costo_min.value !== '' || costo_max.value !== '') {
      bodyData.costo = {
        min: costo_min.value || 0,
        max: costo_max.value || 0
      };
    }

    const response = await fetch(`${config.public.backendHost}/EntradaLista/filter/1/${totalItems.value}`, {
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

    // Mapear los datos a las columnas requeridas en el orden especificado (usar costo y costo_usd)
    const exportData = flattenEntradaLists(data.data).map(item => {
      const costoUnit = Number(item.costo != null ? item.costo : (item.producto?.costo || 0));
      const costoUsdUnit = Number(item.costo_usd != null ? item.costo_usd : (item.producto?.costo_usd || 0));
      const cantidadNum = Number(item.cantidadEntrada || 0);
      return {
        'Producto': item.producto?.nombre || '',
        'Código': item.producto?.codigo || '',
        'Unidad': item.producto?.unidadMedida || '',
        'Cantidad': item.cantidadEntrada,
        'Costo Unitario': costoUnit.toFixed(5),
        'Costo USD': costoUsdUnit.toFixed(5),
        'Total': (cantidadNum * costoUnit).toFixed(5),
        'Total USD': (cantidadNum * costoUsdUnit).toFixed(5),
        'Fecha': item.fecha ? item.fecha.substring(0, 10) : '',
        'Nota': item.nota || '',
        'Contrato': item.contrato?.num_consecutivo || '',
        'Entidad': item.entidad?.nombre || item.contrato?.entidad?.nombre || ''
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Entradas');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `entradas_${date}.xlsx`);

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

// Cargar datos al montar el componente
onMounted(async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    navigateTo('/');
    return;
  }

  await fetchContratos();
  await fetchEntradas();
});
</script>