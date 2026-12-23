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
    <FacturaTemplateModal
      v-model="showInvoiceTemplateModal"
      :entidad="selectedEntidad"
      @updated="handleEntityReferencesUpdated"
    />
    </div>
  </template>
  
  <script setup>
import SeoMeta from '@/components/SeoMeta.vue';
/* global process */
import { ref, computed, h, onMounted } from 'vue';
  import Navbar from "@/components/Navbar.vue";
  import DataTable from "@/components/DataTable.vue";
import EntidadModal from "@/components/EntidadModal.vue";
  import FacturaTemplateModal from "@/components/FacturaTemplateModal.vue";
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
const showInvoiceTemplateModal = ref(false);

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
      name: 'Generar factura HTML',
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
              d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5l5 5v11a2 2 0 01-2 2zM12 3v5h5'
            })
          ])
        }
      },
      buttonClass: 'px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700',
      handler: (item) => {
        selectedEntidad.value = item;
        showInvoiceTemplateModal.value = true;
      }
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
      codigo_nit: formData.codigo_nit,
      facturas_auxiliares: formData.facturas_auxiliares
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

    let responseData = {};
    try {
      responseData = await response.json();
    } catch (error) {
      console.error('No se pudo leer la entidad devuelta por la API:', error);
    }
    const responseEntity = responseData?.data?.entidad || responseData?.entidad || responseData?.data || responseData || {};
    const wasEditing = isEditing.value;

    errorBanner.value = {
      title: wasEditing ? 'Entidad actualizada' : 'Entidad creada',
      description: `La entidad ${formData.nombre} se guardó con éxito.`,
      type: 'success'
    };
    showModal.value = false;
    if (!wasEditing) {
      const savedId = responseEntity.id_entidad || responseEntity.id;
      selectedEntidad.value = {
        ...payload,
        ...(responseEntity && typeof responseEntity === 'object' && !Array.isArray(responseEntity) ? responseEntity : {}),
        id_entidad: savedId || responseEntity?.data?.id_entidad,
        facturas_auxiliares: responseEntity?.facturas_auxiliares ||
          responseEntity?.data?.facturas_auxiliares ||
          payload.facturas_auxiliares
      };
      showInvoiceTemplateModal.value = true;
    }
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

function handleEntityReferencesUpdated(updatedEntity) {
  selectedEntidad.value = { ...selectedEntidad.value, ...updatedEntity };
  const entityIndex = itemsData.value.findIndex((item) => (
    String(item.id_entidad) === String(updatedEntity.id_entidad)
  ));
  if (entityIndex !== -1) {
    itemsData.value[entityIndex] = { ...itemsData.value[entityIndex], ...updatedEntity };
  }
}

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