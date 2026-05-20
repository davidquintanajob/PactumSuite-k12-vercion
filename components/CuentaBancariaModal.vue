<template>
  <div v-if="modelValue" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <!-- MessageBanner para mostrar estado de carga -->
    <div v-if="loadingBanner" class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 pointer-events-none">
      <MessageBanner 
        :title="loadingBanner.title" 
        :description="loadingBanner.description" 
        :type="loadingBanner.type"
        @close="loadingBanner = null" 
        class="pointer-events-auto" 
      />
    </div>
    
    <div class="bg-white rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
      <!-- Encabezado -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          {{ isEditing ? 'Editar Cuenta Bancaria' : 'Nueva Cuenta Bancaria' }}
        </h2>
        <button @click="$emit('update:modelValue', false)" class="text-gray-500 hover:text-gray-700">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Banner de errores -->
      <div v-if="errors.length > 0" class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div class="flex items-start">
          <svg class="h-5 w-5 text-red-600 mt-0.5 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4v2m0-6a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
          <div>
            <h3 class="text-sm font-medium text-red-800 mb-1">Error al guardar</h3>
            <ul class="text-sm text-red-700 space-y-1">
              <li v-for="(error, index) in errors" :key="index" class="flex items-start">
                <span class="mr-2">•</span>
                <span>{{ error }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Cuenta -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Número de Cuenta</label>
          <input
            v-model="formData.cuenta"
            type="text"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
            required
            :disabled="isLoading"
            placeholder="0000-0000-0000-0000"
            maxlength="19"
            @input="formatAccountNumber"
          />
          <p v-if="!isValidAccountFormat(formData.cuenta) && formData.cuenta.length > 0" class="text-xs text-red-600 mt-1">
            El formato debe ser: 0000-0000-0000-0000 (16 dígitos)
          </p>
        </div>

        <!-- Apodo -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Apodo</label>
          <input
            v-model="formData.apodo"
            type="text"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
            :disabled="isLoading"
            placeholder="Opcional: nombre corto o alias"
            maxlength="50"
          />
        </div>

        <!-- Límite -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Límite (HNL)</label>
          <input
            v-model="formData.limite"
            type="number"
            step="0.01"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
            required
            :disabled="isLoading"
            placeholder="Ej: 1000.50"
          />
        </div>

        <!-- Prioridad -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
          <input
            v-model.number="formData.prioridad"
            type="number"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
            required
            :disabled="isLoading"
            placeholder="Ej: 1"
          />
        </div>

        <!-- Botones -->
        <div class="flex justify-end space-x-3 mt-6">
          <button
            type="button"
            @click="$emit('update:modelValue', false)"
            class="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="px-4 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            :disabled="isLoading || !isValidAccountFormat(formData.cuenta)"
          >
            {{ isLoading ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import MessageBanner from '@/components/MessageBanner.vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  cuentaBancaria: {
    type: Object,
    default: () => ({})
  },
  isEditing: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'submit']);

const isLoading = ref(false);
const loadingBanner = ref(null);
const errors = ref([]);
const formData = ref({
  cuenta: '',
  apodo: '',
  limite: '',
  prioridad: ''
});

// Watch para actualizar formData cuando se abre el modal
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    errors.value = [];
    if (props.cuentaBancaria && Object.keys(props.cuentaBancaria).length > 0) {
      formData.value = {
        id_cuentaBancaria: props.cuentaBancaria.id_cuentaBancaria,
        cuenta: props.cuentaBancaria.cuenta || '',
        apodo: props.cuentaBancaria.apodo || '',
        limite: props.cuentaBancaria.limite || '',
        prioridad: props.cuentaBancaria.prioridad || ''
      };
    } else {
      formData.value = {
        cuenta: '',
        apodo: '',
        limite: '',
        prioridad: ''
      };
    }
  }
});

const handleSubmit = async () => {
  try {
    isLoading.value = true;
    errors.value = [];
    emit('submit', formData.value);
  } catch (error) {
    console.error('Error en el modal:', error);
    errors.value = ['Hubo un error al procesar la solicitud.'];
  } finally {
    isLoading.value = false;
  }
};

const setErrors = (errorList) => {
  errors.value = errorList || [];
};

const setLoading = (value) => {
  isLoading.value = value;
};

// Función para validar formato de cuenta bancaria (xxxx-xxxx-xxxx-xxxx)
const isValidAccountFormat = (account) => {
  if (!account) return true; // Permite vacío
  const pattern = /^\d{4}-\d{4}-\d{4}-\d{4}$/;
  return pattern.test(account);
};

// Función para formatear número de cuenta automáticamente
const formatAccountNumber = (event) => {
  let value = event.target.value;
  
  // Permitir solo números y guiones
  value = value.replace(/[^0-9-]/g, '');
  
  // Obtener solo los números
  const digits = value.replace(/-/g, '');
  
  // Limitar a 16 dígitos
  const limitedDigits = digits.slice(0, 16);
  
  // Formatear con guiones en posiciones correctas
  let formatted = '';
  for (let i = 0; i < limitedDigits.length; i++) {
    if (i > 0 && i % 4 === 0) {
      formatted += '-';
    }
    formatted += limitedDigits[i];
  }
  
  formData.value.cuenta = formatted;
};

defineExpose({
  setErrors,
  setLoading
});
</script>

<style scoped>
</style>
