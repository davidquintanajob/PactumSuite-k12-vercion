<template>
  <div class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
    <SeoMeta title="Cuentas Bancarias - Contract Manager" description="Gestiona las cuentas bancarias." canonical="/cuentas-bancarias" />
    <Navbar />
    
    <!-- Banner de error -->
    <div v-if="errorBanner" class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 pointer-events-none">
      <MessageBanner :title="errorBanner.title" :description="errorBanner.description" :type="errorBanner.type"
        @close="errorBanner = null" class="pointer-events-auto" />
    </div>

    <!-- Banner de confirmación para eliminar -->
    <div v-if="showConfirmBanner" class="fixed top-24 left-1/2 transform -translate-x-1/2 z-[10000] w-full max-w-md px-4 pointer-events-auto">
      <ConfirmBanner
        :title="'¿Estás seguro que deseas eliminar esta cuenta bancaria?'"
        :description="'Esta acción no se puede deshacer.'"
        :icon="deleteIcon"
        type="warning"
        @confirm="confirmDeleteCuentaBancaria"
        @close="showConfirmBanner = false"
      />
    </div>

    <!-- Contenedor principal -->
    <div class="w-[95%] mx-auto px-4 py-4">
      <div class="flex justify-between items-center mb-4 mt-20 md:mt-0">
        <h2 class="text-2xl font-bold">Cuentas Bancarias</h2>
        <button v-if="!isInvitado" @click="nuevaCuentaBancaria"
          class="px-4 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nueva Cuenta Bancaria
        </button>
      </div>

      <!-- Tabla de cuentas bancarias -->
      <div class="bg-white rounded-lg shadow-md overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <!-- Encabezado de la tabla -->
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Apodo</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cuenta</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Límite</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prioridad</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ventas (mes)</th>
                <th v-if="!isInvitado" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <!-- Cuerpo de la tabla -->
            <tbody class="divide-y divide-gray-200">
              <!-- Estado de carga -->
              <tr v-if="isLoading">
                <td :colspan="isInvitado ? 5 : 6" class="px-6 py-4 text-center">
                  <div class="flex justify-center items-center">
                    <svg class="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span class="ml-2">Cargando datos...</span>
                  </div>
                </td>
              </tr>
              <!-- Datos de la tabla -->
              <tr v-else-if="itemsData.length > 0" v-for="(item, index) in itemsData" :key="index" class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm text-gray-900">{{ item.apodo || '-' }}</td>
                <td class="px-6 py-4 text-sm text-gray-900">{{ item.cuenta }}</td>
                <td class="px-6 py-4 text-sm text-gray-900">{{ formatCurrency(item.limite) }}</td>
                <td class="px-6 py-4 text-sm text-gray-900">{{ item.prioridad }}</td>
                <td class="px-6 py-4 text-sm text-gray-900">{{ formatCurrency(item.montoVentasMes || 0) }}</td>
                <td v-if="!isInvitado" class="px-6 py-4 text-sm text-gray-900 space-x-2">
                  <button
                    type="button"
                    @click="editarCuentaBancaria(item)"
                    class="px-3 py-1 bg-accent text-neutral rounded-lg hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    @click="deleteCuentaBancaria(item)"
                    class="px-3 py-1 bg-danger text-neutral rounded-lg hover:bg-danger/90 focus:outline-none focus:ring-2 focus:ring-danger"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
              <!-- Mensaje cuando no hay datos -->
              <tr v-else>
                <td :colspan="isInvitado ? 5 : 6" class="px-6 py-4 text-center text-sm text-gray-500">
                  No hay cuentas bancarias disponibles
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal de Cuenta Bancaria -->
    <CuentaBancariaModal v-model="showModal" :cuenta-bancaria="selectedCuentaBancaria" :is-editing="isEditing"
      @submit="handleCuentaBancariaSubmit" ref="cuentaBancariaModalRef" />
  </div>
</template>

<script setup>
import SeoMeta from '@/components/SeoMeta.vue';
import { ref, computed, onMounted } from 'vue';
import Navbar from "@/components/Navbar.vue";
import CuentaBancariaModal from "@/components/CuentaBancariaModal.vue";
import MessageBanner from '@/components/MessageBanner.vue';
import ConfirmBanner from '@/components/ConfirmBanner.vue';

const config = useRuntimeConfig();

// Variables reactivas
const showModal = ref(false);
const selectedCuentaBancaria = ref({});
const isEditing = ref(false);
const isLoading = ref(false);
const itemsData = ref([]);
const errorBanner = ref(null);
const showConfirmBanner = ref(false);
const cuentaBancariaToDelete = ref(null);
const cuentaBancariaModalRef = ref(null);
const deleteIcon = null;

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

// Función para formatear moneda (siempre usa prefijo '$' y dos decimales)
const formatCurrency = (value) => {
  const number = Number(value) || 0;
  const formatted = new Intl.NumberFormat('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
  return `$${formatted}`;
};

// Función para formatear fecha
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

// Función para cargar datos de la API
const fetchCuentasBancarias = async () => {
  try {
    isLoading.value = true;
    const token = localStorage.getItem('token');

    // Construir fecha actual en formato YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    const endpoint = `${config.public.backendHost}/CuentaBancaria/ventasMes/${today}`;

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      }
    });

    // Manejo de errores
    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión Expirada',
        description: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
        type: 'warning'
      };
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      setTimeout(() => {
        navigateTo('/login');
      }, 3000);
      return;
    }
    if (response.status === 403) {
      errorBanner.value = {
        title: 'Acceso Denegado',
        description: 'No tienes permisos para realizar esta acción.',
        type: 'error'
      };
      return;
    }

    const data = await response.json();
    itemsData.value = Array.isArray(data) ? data : (data.data || []);
  } catch (error) {
    console.error('Error al cargar las cuentas bancarias:', error);
    errorBanner.value = {
      title: 'Error',
      description: 'Error al cargar las cuentas bancarias.',
      type: 'error'
    };
  } finally {
    isLoading.value = false;
  }
};

// Función para crear nueva cuenta bancaria
const nuevaCuentaBancaria = () => {
  selectedCuentaBancaria.value = {};
  isEditing.value = false;
  showModal.value = true;
};

// Función para editar cuenta bancaria
const editarCuentaBancaria = (item) => {
  selectedCuentaBancaria.value = { ...item };
  isEditing.value = true;
  showModal.value = true;
};

// Función para eliminar cuenta bancaria
const deleteCuentaBancaria = (item) => {
  cuentaBancariaToDelete.value = item;
  showConfirmBanner.value = true;
};

// Confirmar eliminación
const confirmDeleteCuentaBancaria = async () => {
  if (!cuentaBancariaToDelete.value) return;

  try {
    isLoading.value = true;
    const token = localStorage.getItem('token');

    const response = await fetch(`${config.public.backendHost}/CuentaBancaria/${cuentaBancariaToDelete.value.id_cuentaBancaria}`, {
      method: 'DELETE',
      headers: {
        'Authorization': token,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al eliminar');
    }

    errorBanner.value = {
      title: 'Éxito',
      description: 'Cuenta bancaria eliminada correctamente.',
      type: 'success'
    };

    showConfirmBanner.value = false;
    cuentaBancariaToDelete.value = null;
    fetchCuentasBancarias();
  } catch (error) {
    console.error('Error al eliminar:', error);
    errorBanner.value = {
      title: 'Error',
      description: 'Error al eliminar la cuenta bancaria.',
      type: 'error'
    };
  } finally {
    isLoading.value = false;
  }
};

// Manejador de envío del formulario del modal
const handleCuentaBancariaSubmit = async (formData) => {
  try {
    if (cuentaBancariaModalRef.value) {
      cuentaBancariaModalRef.value.setLoading(true);
    }
    
    const token = localStorage.getItem('token');
    const method = isEditing.value ? 'PUT' : 'POST';
    const url = isEditing.value 
      ? `${config.public.backendHost}/CuentaBancaria/${formData.id_cuentaBancaria}`
      : `${config.public.backendHost}/CuentaBancaria`;

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        cuenta: formData.cuenta,
        apodo: formData.apodo,
        limite: formData.limite,
        prioridad: formData.prioridad
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Parsear errores de la API
      let errorMessages = [];
      if (errorData.errors && Array.isArray(errorData.errors)) {
        errorMessages = errorData.errors;
      } else if (errorData.message) {
        errorMessages = [errorData.message];
      } else {
        errorMessages = ['Error al guardar la cuenta bancaria.'];
      }
      
      // Mostrar errores en el modal
      if (cuentaBancariaModalRef.value) {
        cuentaBancariaModalRef.value.setErrors(errorMessages);
      }
      
      if (cuentaBancariaModalRef.value) {
        cuentaBancariaModalRef.value.setLoading(false);
      }
      return;
    }

    errorBanner.value = {
      title: 'Éxito',
      description: isEditing.value ? 'Cuenta bancaria actualizada correctamente.' : 'Cuenta bancaria creada correctamente.',
      type: 'success'
    };

    showModal.value = false;
    fetchCuentasBancarias();
  } catch (error) {
    console.error('Error:', error);
    const errorMessages = [error.message || 'Error al guardar la cuenta bancaria.'];
    
    if (cuentaBancariaModalRef.value) {
      cuentaBancariaModalRef.value.setErrors(errorMessages);
    }
  } finally {
    if (cuentaBancariaModalRef.value) {
      cuentaBancariaModalRef.value.setLoading(false);
    }
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchCuentasBancarias();
});
</script>

<style scoped>
</style>
