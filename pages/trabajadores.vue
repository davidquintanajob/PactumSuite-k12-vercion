<template>
  <div class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
    <SeoMeta title="Trabajadores - Contract Manager" description="Registra y gestiona trabajadores autorizados y sus contratos." canonical="/trabajadores" />
    <Navbar />
    <div v-if="errorBanner"
      class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 pointer-events-none">
      <MessageBanner :title="errorBanner.title" :description="errorBanner.description" :type="errorBanner.type"
        @close="errorBanner = null" class="pointer-events-auto" />
    </div>
    <div v-if="showConfirmBanner" class="fixed top-24 left-1/2 transform -translate-x-1/2 z-[10000] w-full max-w-md px-4 pointer-events-auto">
      <ConfirmBanner
        :title="'¿Estás seguro que deseas eliminar este trabajador?'"
        :description="'Esta acción no se puede deshacer.'"
        type="warning"
        @confirm="confirmDeleteTrabajador"
        @close="showConfirmBanner = false"
      />
    </div>
    <!-- Barra de búsqueda y filtros -->
    <div class="w-[95%] mx-auto px-4 py-4 md:py-4 mt-20 md:mt-0">
      <div class="bg-white rounded-lg shadow-md p-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-4 md:mb-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Buscar por nombre</label>
            <div class="relative">
              <input
                type="text"
                v-model="searchNombre"
                placeholder="Ingrese el nombre..."
                class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                @keyup.enter="handleSearch"
              >
              <div class="absolute left-3 top-2.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Buscar por cargo</label>
            <input
              type="text"
              v-model="searchCargo"
              placeholder="Ingrese el cargo..."
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Carnet de Identidad</label>
            <input
              type="text"
              v-model="searchCarnet"
              placeholder="Carnet de identidad..."
              maxlength="11"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @input="onCarnetInput"
              @keyup.enter="handleSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Entidad</label>
            <SelectSearch
              v-model="searchEntidad"
              :options="entidades"
              labelKey="nombre"
              valueKey="id_entidad"
              placeholder="Buscar entidad..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Función</label>
            <SelectSearch
              v-model="searchFuncion"
              :options="funcionOptions"
              labelKey="label"
              valueKey="value"
              placeholder="Seleccionar función..."
            />
          </div>
        </div>
        <div class="flex justify-end mt-4 gap-2 flex-wrap">
          <button @click="handleSearch"
            class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors">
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
          <button v-if="!isInvitado" @click="exportToExcelWithContratos"
            class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12h2v2H7v-2zM11 12h2v2h-2v-2zM15 12h2v2h-2v-2z" />
            </svg>
            Exportar a Excel con Contratos
          </button>
        </div>
      </div>
    </div>
    <!-- Tabla de Trabajadores -->
    <div class="w-[95%] mx-auto px-4 py-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">Trabajadores Autorizados</h2>
        <button v-if="!isInvitado" @click="nuevaTrabajador"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Trabajador
        </button>
      </div>
      <DataTable
        :columns="trabajadoresColumns"
        :items="trabajadoresData"
        :actions="isInvitado ? [] : trabajadoresActions"
        :total-items="totalTrabajadores"
        :items-per-page="itemsPorPage"
        :current-page="currentPage"
        :is-loading="isLoading"
        @page-change="handlePageChange"
        @row-click="handleRowClick"
      />
    </div>
    <!-- Modal de Trabajador -->
    <TrabajadorModal v-model="showModal" :trabajador="selectedTrabajador" :is-editing="isEditing" :is-viewing="isViewing" @submit="handleSubmit" />
    <!-- Modal de Asociación -->
    <TrabajadorAsociacionModal v-model="showAsociacionModal" :trabajador="selectedTrabajador" :entidades="entidades" @save-associations="handleSaveAssociations" />
  </div>
</template>

<script setup>
import { ref, onMounted, h, computed } from 'vue';
import SeoMeta from '@/components/SeoMeta.vue';
import Navbar from '@/components/Navbar.vue';
import DataTable from '@/components/DataTable.vue';
import TrabajadorModal from '@/components/TrabajadorModal.vue';
import TrabajadorAsociacionModal from '@/components/TrabajadorAsociacionModal.vue';
import SelectSearch from '@/components/SelectSearch.vue';
import MessageBanner from '@/components/MessageBanner.vue';
import ConfirmBanner from '@/components/ConfirmBanner.vue';
import { useRouter } from 'nuxt/app';
import * as XLSX from 'xlsx';

const { navigateTo } = useRouter();

const searchNombre = ref('');
const searchCargo = ref('');
const searchCarnet = ref('');
const searchEntidad = ref('');
const searchFuncion = ref('');
const funcionOptions = ref([
  { label: 'Todos', value: '' },
  { label: 'Concidia', value: 'Concidia' },
  { label: 'Firma', value: 'Firma' },
  { label: 'Concidia y Firma', value: 'Concidia y Firma' }
]);
const trabajadoresData = ref([]);
const totalTrabajadores = ref(0);
const itemsPorPage = ref(10);
const currentPage = ref(1);
const isLoading = ref(false);
const showModal = ref(false);
const showAsociacionModal = ref(false);
const selectedTrabajador = ref(null);
const entidades = ref([]);
const isEditing = ref(false);
const isViewing = ref(false);
const errorBanner = ref(null);
const showConfirmBanner = ref(false);
const trabajadorAEliminar = ref(null);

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

const trabajadoresColumns = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'cargo', label: 'Cargo' },
  { key: 'carnet_identidad', label: 'Carnet' },
  { key: 'funcion', label: 'Función' },
  { key: 'contratosAsociados', label: 'Contratos Asociados' }
];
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
const trabajadoresActions = [
  {
    name: 'Editar',
    icon: {
      render() {
        return h('svg', { xmlns: 'http://www.w3.org/2000/svg', class: 'h-5 w-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
          h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' })
        ]);
      }
    },
    handler: (trabajador) => {
      selectedTrabajador.value = trabajador;
      isEditing.value = true;
      isViewing.value = false;
      showModal.value = true;
    },
    buttonClass: 'px-3 py-1 bg-accent text-neutral rounded-md hover:bg-accent/90'
  },
  {
    name: 'Asociar',
    icon: {
      render() {
        return h('svg', { xmlns: 'http://www.w3.org/2000/svg', class: 'h-5 w-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
          h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4' })
        ]);
      }
    },
    handler: (trabajador) => {
      selectedTrabajador.value = trabajador;
      showAsociacionModal.value = true;
    },
    buttonClass: 'px-3 py-1 bg-primary text-neutral rounded-md hover:bg-primary/90'
  },
  {
    name: 'Eliminar',
    icon: deleteIcon,
    handler: (trabajador) => {
      trabajadorAEliminar.value = trabajador;
      showConfirmBanner.value = true;
    },
    buttonClass: 'px-3 py-1 bg-danger text-neutral rounded-md hover:bg-danger/90'
  }
];

const fetchEntidades = async () => {
  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();
    const res = await fetch(`${config.public.backendHost}/entidad`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Accept': 'application/json'
      }
    });
    const data = await res.json();
    entidades.value = Array.isArray(data.data) ? data.data : [];
  } catch (error) {
    entidades.value = [];
  }
};

const fetchTrabajadores = async (page = currentPage.value, limit = itemsPorPage.value) => {
  isLoading.value = true;
  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();
    const body = {
      nombre: searchNombre.value,
      cargo: searchCargo.value,
      carnet_identidad: searchCarnet.value,
      id_entidad: searchEntidad.value,
      funcion: searchFuncion.value
    };
    const res = await fetch(`${config.public.backendHost}/trabajadorAutorizado/filter/${page}/${limit}`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    trabajadoresData.value = Array.isArray(data.data)
      ? data.data.map(t => ({ ...t, contratosAsociados: Array.isArray(t.contratos) ? t.contratos.length : 0 }))
      : [];
    totalTrabajadores.value = data.pagination?.total || 0;
  } catch (error) {
    trabajadoresData.value = [];
    totalTrabajadores.value = 0;
  } finally {
    isLoading.value = false;
  }
};

const handlePageChange = (page) => {
  currentPage.value = page;
  fetchTrabajadores(page);
};

// Abrir modal al hacer click en la fila
const handleRowClick = (item) => {
  selectedTrabajador.value = item;
  isEditing.value = false;
  isViewing.value = true;
  showModal.value = true;
};

onMounted(() => {
  fetchTrabajadores();
  fetchEntidades();
});

const handleSubmit = async (trabajador) => {
  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();
    
    const url = isEditing.value
      ? `${config.public.backendHost}/trabajadorAutorizado/UpdateTrabajadorAutorizado/${selectedTrabajador.value.id_trabajador_autorizado}`
      : `${config.public.backendHost}/trabajadorAutorizado/createTrabajadorAutorizado`;

    const response = await fetch(url, {
      method: isEditing.value ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify(trabajador)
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

    // Si la respuesta es 400 o 500, mostrar los errores de validación
    if (response.status === 400 || response.status === 500) {
      const errorData = await response.json();
      if (errorData.error) {
        errorBanner.value = {
          title: `Errores de validación: ${response.status}`,
          description: errorData.message,
          type: 'error'
        };
      } else {
        errorBanner.value = {
          title: `Error: ${response.status}`,
          description: JSON.stringify(errorData),
          type: 'error'
        };
      }
      return;
    }

    if (response.ok) {
      if (isEditing.value) {
        errorBanner.value = {
          title: `Trabajador Actualizado: ${response.status}`,
          description: `El trabajador ${trabajador.nombre} se actualizó con éxito`,
          type: 'success'
        };
      } else {
        errorBanner.value = {
          title: `Trabajador Creado: ${response.status}`,
          description: `El trabajador ${trabajador.nombre} se creó con éxito`,
          type: 'success'
        };
      }
      // Recargar los datos después de crear/editar
      await fetchTrabajadores(currentPage.value, itemsPorPage.value);
      // Cerrar modal y resetear estados
      showModal.value = false;
      selectedTrabajador.value = null;
      isEditing.value = false;
      isViewing.value = false;
    } else {
      console.error('Error al guardar el trabajador');
    }
  } catch (error) {
    console.error('Error:', error);
    errorBanner.value = {
      title: 'Error',
      description: error.message,
      type: 'error'
    };
  }
};

const onCarnetInput = (e) => {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length > 11) value = value.slice(0, 11);
  searchCarnet.value = value;
};

const nuevaTrabajador = () => {
  selectedTrabajador.value = null;
  isEditing.value = false;
  isViewing.value = false;
  showModal.value = true;
};

const handleSaveAssociations = (data) => {
  console.log('Guardando asociaciones:', data);
  // Aquí implementarías la lógica para guardar las asociaciones
  showAsociacionModal.value = false;
  fetchTrabajadores(); // Recargar datos
};

async function confirmDeleteTrabajador() {
  showConfirmBanner.value = false;
  if (!trabajadorAEliminar.value) return;
  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();
    const response = await fetch(`${config.public.backendHost}/trabajadorAutorizado/DeleteTrabajadorAutorizado/${trabajadorAEliminar.value.id_trabajador_autorizado}`, {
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
        description: errorData.message || JSON.stringify(errorData),
        type: 'error'
      };
      return;
    }
    errorBanner.value = {
      title: 'Trabajador eliminado',
      description: `El trabajador fue eliminado correctamente`,
      type: 'success'
    };
    await fetchTrabajadores(currentPage.value, itemsPorPage.value);
  } catch (error) {
    errorBanner.value = {
      title: 'Error',
      description: error.message,
      type: 'error'
    };
  } finally {
    trabajadorAEliminar.value = null;
  }
}

const handleSearch = async () => {
  try {
    isLoading.value = true;
    await fetchTrabajadores(1, itemsPorPage.value);
  } catch (error) {
    console.error('Error al buscar trabajadores:', error);
  } finally {
    isLoading.value = false;
  }
};

async function exportToExcel() {
  // Mostrar mensaje de consulta de datos
  errorBanner.value = {
    title: 'Consultando datos',
    description: 'Se están consultando los datos, la descarga comenzará en breve.',
    type: 'info'
  };

  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();

    // Datos para el body
    const bodyData = {
      nombre: searchNombre.value,
      cargo: searchCargo.value,
      carnet_identidad: searchCarnet.value,
      id_entidad: searchEntidad.value,
      funcion: searchFuncion.value
    };

    const response = await fetch(`${config.public.backendHost}/trabajadorAutorizado/filter/1/${totalTrabajadores.value}`, {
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
      'Nombre': item.nombre,
      'Cargo': item.cargo,
      'Carnet de Identidad': item.carnet_identidad,
      'Teléfono': item.num_telefono,
      'Función': item.funcion,
      'Contratos Asociados': Array.isArray(item.contratos) ? item.contratos.length : 0
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Trabajadores');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `trabajadores_${date}.xlsx`);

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

async function exportToExcelWithContratos() {
  // Mostrar mensaje de consulta de datos
  errorBanner.value = {
    title: 'Consultando datos',
    description: 'Se están consultando los datos, la descarga comenzará en breve.',
    type: 'info'
  };

  try {
    const token = localStorage.getItem('token');
    const config = useRuntimeConfig();

    // Datos para el body
    const bodyData = {
      nombre: searchNombre.value,
      cargo: searchCargo.value,
      carnet_identidad: searchCarnet.value,
      id_entidad: searchEntidad.value,
      funcion: searchFuncion.value
    };

    const response = await fetch(`${config.public.backendHost}/trabajadorAutorizado/filter/1/${totalTrabajadores.value}`, {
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

    // Crear filas para cada trabajador y sus contratos
    const exportData = [];
    data.data.forEach(trabajador => {
      if (Array.isArray(trabajador.contratos)) {
        trabajador.contratos.forEach(contrato => {
          exportData.push({
            'Nombre Trabajador': trabajador.nombre,
            'Cargo Trabajador': trabajador.cargo,
            'Función Trabajador': trabajador.funcion,
            'Carnet Identidad': trabajador.carnet_identidad,
            'Teléfono Trabajador': trabajador.num_telefono,
            'ID Contrato': contrato.id_contrato,
            'Número Consecutivo': contrato.num_consecutivo,
            'Fecha Inicio': contrato.fecha_inicio ? new Date(contrato.fecha_inicio).toLocaleDateString('es-ES') : '',
            'Fecha Fin': contrato.fecha_fin ? new Date(contrato.fecha_fin).toLocaleDateString('es-ES') : '',
            'Clasificación': contrato.clasificacion,
            'Nota': contrato.nota,
            'Cliente/Proveedor': contrato.ClienteOProveedor,
            'Vigencia Facturas (Días)': contrato.vigenciaFacturasDias,
            'Tipo Contrato': contrato.tipoContrato ? contrato.tipoContrato.nombre : '',
            'Entidad': contrato.entidad ? contrato.entidad.nombre : '',
            'Dirección Entidad': contrato.entidad ? contrato.entidad.direccion : '',
            'Teléfono Entidad': contrato.entidad ? contrato.entidad.telefono : '',
            'Email Entidad': contrato.entidad ? contrato.entidad.email : '',
            'Organismo': contrato.entidad ? contrato.entidad.organismo : '',
            'Tipo Entidad': contrato.entidad ? contrato.entidad.tipo_entidad : '',
            'Código REO': contrato.entidad ? contrato.entidad.codigo_reo : '',
            'Código NIT': contrato.entidad ? contrato.entidad.codigo_nit : ''
          });
        });
      }
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Trabajadores con Contratos');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `trabajadores_contratos_${date}.xlsx`);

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