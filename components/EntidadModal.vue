<template>
  <div v-if="modelValue" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div class="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
      <!-- Encabezado -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          {{ props.isViewing ? 'Detalles de Entidad' : (isEditing ? 'Editar Entidad' : 'Nueva Entidad') }}
        </h2>
        <button @click="$emit('update:modelValue', false)" class="text-gray-500 hover:text-gray-700">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Nombre -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              v-model="formData.nombre"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
              required
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese el nombre"
            />
          </div>

          <!-- Dirección -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
            <input
              v-model="formData.direccion"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese la dirección"
            />
          </div>

          <!-- Teléfono -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              v-model="formData.telefono"
              type="tel"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              @input="onTelefonoInput"
              placeholder="Ej: +50312345678"
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              v-model="formData.email"
              type="email"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="ejemplo@correo.com"
            />
          </div>

          <!-- Cuenta Bancaria -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Cuenta Bancaria</label>
            <input
              v-model="formData.cuenta_bancaria"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              maxlength="19"
              @input="onCuentaBancariaInput"
              placeholder="0000-0000-0000-0000"
            />
          </div>

          <!-- Tipo de Entidad -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Entidad</label>
            <input
              v-model="formData.tipo_entidad"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ingrese el tipo de entidad"
              required
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
            />
          </div>

          <!-- Código REEUP -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Código REEUP</label>
            <input
              v-model="formData.codigo_reo"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese el código REEUP"
            />
          </div>

          <!-- Código NIT -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Código NIT</label>
            <input
              v-model="formData.codigo_nit"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese el código NIT"
            />
          </div>

          <!-- Organismo -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Organismo</label>
            <input
              v-model="formData.organismo"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese el organismo"
            />
          </div>

          <!-- Consecutivo -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Consecutivo</label>
            <input
              v-model="formData.consecutivo"
              type="text"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :readonly="props.isViewing"
              :disabled="props.isViewing || isLoading"
              placeholder="Ingrese el consecutivo"
            />
          </div>
        </div>

        <section class="border-t pt-5">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
            <div>
              <h3 class="text-lg font-semibold text-gray-800">Facturas auxiliares</h3>
              <p class="text-sm text-gray-600">Agrega fotos de facturas, logos u otros componentes como referencia.</p>
            </div>
            <label v-if="!props.isViewing" class="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer text-sm">
              Agregar imágenes o PDF
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                multiple
                class="hidden"
                :disabled="isLoading"
                @change="handleAuxiliaryFiles"
              />
            </label>
          </div>

          <p v-if="isProcessingFiles" class="text-sm text-blue-700 mb-3">Procesando archivos sin reducir su calidad...</p>
          <p v-if="attachmentLoadError" class="text-sm text-red-600 mb-3">{{ attachmentLoadError }}</p>
          <div v-if="facturasAuxiliares.length" class="space-y-3">
            <article
              v-for="(factura, index) in facturasAuxiliares"
              :key="factura.id || `${factura.nombre || 'referencia'}-${index}`"
              class="grid grid-cols-1 md:grid-cols-[120px_1fr_auto] gap-3 items-center border rounded-lg p-3"
            >
              <img
                v-if="factura.archivo && factura.archivo.startsWith('data:image/')"
                :src="factura.archivo"
                :alt="factura.nota || `Referencia ${index + 1}`"
                class="w-full h-24 object-contain bg-gray-50 rounded"
              />
              <div v-else class="h-24 flex items-center justify-center bg-gray-50 rounded text-sm text-gray-600">
                Documento PDF
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nota de referencia</label>
                <input
                  v-model="factura.nota"
                  type="text"
                  maxlength="500"
                  placeholder="Ej.: Logo de la factura o encabezado"
                  class="w-full px-3 py-2 rounded-lg border border-gray-300"
                  :readonly="props.isViewing"
                  :disabled="isLoading"
                />
                <p v-if="factura.nombre" class="text-xs text-gray-500 mt-1">{{ factura.nombre }}</p>
              </div>
              <button
                v-if="!props.isViewing"
                type="button"
                class="text-red-600 hover:text-red-800 text-sm"
                :disabled="isLoading"
                @click="removeAuxiliaryFile(index)"
              >
                Quitar
              </button>
            </article>
          </div>
          <p v-else class="text-sm text-gray-500">No hay referencias cargadas para esta entidad.</p>
          <p v-if="modeloHtmlGuardado" class="mt-3 rounded bg-indigo-50 p-3 text-sm text-indigo-800">
            Esta entidad tiene un modelo HTML guardado. Se conserva por separado y se administra desde la acción de generación de factura.
          </p>
        </section>

        <!-- Botones de acción -->
        <div class="flex justify-end space-x-4 mt-6" v-if="!props.isViewing">
          <button
            type="button"
            @click="$emit('update:modelValue', false)"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="px-4 py-2 text-neutral bg-primary rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isSubmitting ? 'Guardando...' : 'Procesando...' }}
            </span>
            <span v-else>
              {{ isEditing ? 'Guardar Cambios' : 'Crear Entidad' }}
            </span>
          </button>
        </div>
      </form>
      <div v-if="props.isViewing || isEditing" class="mt-8">
        <h3 class="text-lg font-semibold mb-2">Datos De Contratos</h3>
        <DataTable
          :columns="contratosColumns"
          :items="contratosData"
          :total-items="contratosTotal"
          :items-per-page="contratosPerPage"
          :current-page="contratosPage"
          :is-loading="false"
          @page-change="handleContratosPageChange"
        />
      </div>
      <div v-if="errorMsg" class="text-red-600 text-sm mt-2">{{ errorMsg }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import DataTable from './DataTable.vue';

const HTML_TEMPLATE_NOTE = '__PACTUM_INVOICE_HTML_TEMPLATE_V1__';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  entidad: {
    type: Object,
    default: () => ({})
  },
  isEditing: {
    type: Boolean,
    default: false
  },
  isViewing: {
    type: Boolean,
    default: false
  },
  isSubmitting: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'submit']);

const formData = ref({
  nombre: '',
  direccion: '',
  telefono: '',
  email: '',
  cuenta_bancaria: '',
  tipo_entidad: '',
  codigo_reo: '',
  codigo_nit: '',
  organismo: '',
  consecutivo: ''
});

const errorMsg = ref('');
const facturasAuxiliares = ref([]);
const modeloHtmlGuardado = ref(null);
const isProcessingFiles = ref(false);
const attachmentLoadError = ref('');
const isLoading = computed(() => props.isSubmitting || isProcessingFiles.value);
const config = useRuntimeConfig();
let entityLoadId = 0;

// Observar cambios en la entidad para cargar datos cuando se abre el modal
watch(() => props.entidad, async (newEntidad) => {
  const currentLoadId = ++entityLoadId;
  errorMsg.value = '';
  attachmentLoadError.value = '';
  facturasAuxiliares.value = [];
  modeloHtmlGuardado.value = null;
  if (newEntidad && Object.keys(newEntidad).length > 0) {
    formData.value = {
      nombre: newEntidad.nombre || '',
      direccion: newEntidad.direccion || '',
      telefono: newEntidad.telefono || '',
      email: newEntidad.email || '',
      cuenta_bancaria: newEntidad.cuenta_bancaria || '',
      tipo_entidad: newEntidad.tipo_entidad || '',
      codigo_reo: newEntidad.codigo_reo || '',
      codigo_nit: newEntidad.codigo_nit || '',
      organismo: newEntidad.organismo || '',
      consecutivo: newEntidad.consecutivo || ''
    };
    const referencias = Array.isArray(newEntidad.facturas_auxiliares) ? newEntidad.facturas_auxiliares : [];
    if (referencias.length && import.meta.client) {
      isProcessingFiles.value = true;
      try {
        const loadedReferences = await Promise.all(referencias.map(loadAuxiliaryReference));
        if (currentLoadId === entityLoadId) {
          modeloHtmlGuardado.value = loadedReferences.find((reference) => reference.isHtmlTemplate) || null;
          facturasAuxiliares.value = loadedReferences.filter((reference) => !reference.isHtmlTemplate);
        }
      } catch (error) {
        console.error('Error al cargar las facturas auxiliares:', error);
        if (currentLoadId === entityLoadId) {
          attachmentLoadError.value = 'No se pudieron cargar todas las referencias existentes. No guardes la entidad hasta resolver el problema.';
        }
      } finally {
        if (currentLoadId === entityLoadId) isProcessingFiles.value = false;
      }
    }
  } else {
    // Resetear el formulario si no hay entidad
    formData.value = {
      nombre: '',
      direccion: '',
      telefono: '',
      email: '',
      cuenta_bancaria: '',
      tipo_entidad: '',
      codigo_reo: '',
      codigo_nit: '',
      organismo: '',
      consecutivo: ''
    };
  }
}, { immediate: true });

function onTelefonoInput(e) {
  let value = e.target.value;
  // Permitir solo 0-9, + y - en cualquier posición
  value = value.replace(/[^0-9+-]/g, '');
  // Solo un + al inicio
  if (value.startsWith('+')) {
    value = '+' + value.slice(1).replace(/\+/g, '');
  } else {
    value = value.replace(/\+/g, '');
  }
  // Ya no hay límite de caracteres
  formData.value.telefono = value;
}

function onCuentaBancariaInput(e) {
  let value = e.target.value;
  // Eliminar todo lo que no sea número
  value = value.replace(/[^0-9]/g, '');
  // Formatear a 0000-0000-0000-0000 (19 caracteres incluyendo guiones)
  let formatted = '';
  for (let i = 0; i < value.length && i < 16; i++) {
    if (i > 0 && i % 4 === 0 && formatted.split('-').length <= 3) {
      formatted += '-';
    }
    formatted += value[i];
  }
  formData.value.cuenta_bancaria = formatted;
}

const handleSubmit = async () => {
  errorMsg.value = '';
  if (attachmentLoadError.value) {
    errorMsg.value = attachmentLoadError.value;
    return;
  }
  
  // Validación de campos obligatorios
  if (!formData.value.nombre || formData.value.nombre.trim() === '') {
    errorMsg.value = 'El nombre es obligatorio.';
    return;
  }
  
  if (!formData.value.direccion || formData.value.direccion.trim() === '') {
    errorMsg.value = 'La dirección es obligatoria.';
    return;
  }
  
  if (!formData.value.telefono || formData.value.telefono.trim() === '') {
    errorMsg.value = 'El teléfono es obligatorio.';
    return;
  }
  
  if (!formData.value.tipo_entidad || formData.value.tipo_entidad.trim() === '') {
    errorMsg.value = 'El tipo de entidad es obligatorio.';
    return;
  }
  
  // Validación Teléfono: solo un + al inicio, el resto números o guiones, sin límite de caracteres
  if (!/^\+?[0-9-]+$/.test(formData.value.telefono)) {
    errorMsg.value = 'El teléfono solo puede contener un símbolo + al inicio, números y guiones.';
    return;
  }
  
  // Validación Cuenta Bancaria: formato 0000-0000-0000-0000 (solo si se proporciona)
  if (formData.value.cuenta_bancaria && formData.value.cuenta_bancaria.trim() !== '' && !/^\d{4}-\d{4}-\d{4}-\d{4}$/.test(formData.value.cuenta_bancaria)) {
    errorMsg.value = 'La cuenta bancaria debe tener el formato 0000-0000-0000-0000 (16 dígitos y 3 guiones).';
    return;
  }
  
  emit('submit', {
    ...formData.value,
    facturas_auxiliares: [
      ...facturasAuxiliares.value.map(({ nota, archivo }) => ({ nota, archivo })),
      ...(modeloHtmlGuardado.value ? [{
        nota: HTML_TEMPLATE_NOTE,
        archivo: modeloHtmlGuardado.value.archivo
      }] : [])
    ]
  });
};

async function readBlobAsDataUrl(blob) {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(blob);
  });
}

async function prepareAuxiliaryFile(file) {
  if (file.type === 'application/pdf') return await readBlobAsDataUrl(file);
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error(`El formato de ${file.name} no es compatible.`);
  }

  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo procesar la imagen.');
    context.drawImage(image, 0, 0);
    const losslessPng = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo comprimir la imagen.'));
      }, 'image/png');
    });
    return await readBlobAsDataUrl(losslessPng.size < file.size ? losslessPng : file);
  } finally {
    image.close();
  }
}

async function loadAuxiliaryReference(reference) {
  let archivo = reference.archivo;
  let isHtmlTemplate = isHtmlTemplateReference(reference);
  if (!archivo && reference.url) {
    const backendHost = config.public.backendHost;
    const url = new URL(resolveBackendAssetUrl(reference.url, backendHost));
    const headers = {};
    if (backendHost && url.origin === new URL(backendHost).origin) {
      const token = localStorage.getItem('token');
      if (token) headers.Authorization = token;
    }
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error(`No se pudo descargar una referencia (${response.status}).`);
    const blob = await response.blob();
    isHtmlTemplate = isHtmlTemplate || blob.type.includes('text/html');
    archivo = blob.type.startsWith('image/') || blob.type === 'application/pdf'
      ? await prepareAuxiliaryFile(new File([blob], reference.nombre || 'referencia', { type: blob.type }))
      : await readBlobAsDataUrl(blob);
  }
  if (!archivo) throw new Error('La referencia no contiene archivo ni URL.');
  if (!archivo.startsWith('data:')) archivo = `data:application/pdf;base64,${archivo}`;
  return {
    nota: reference.nota || '',
    archivo,
    nombre: reference.nombre || '',
    isHtmlTemplate: isHtmlTemplate || archivo.startsWith('data:text/html')
  };
}

function resolveBackendAssetUrl(url, backendHost) {
  const baseUrl = `${(backendHost || window.location.origin).replace(/\/+$/, '')}/`;
  const isAbsoluteUrl = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url);
  return new URL(isAbsoluteUrl ? url : url.replace(/^\/+/, ''), baseUrl).href;
}

function isHtmlTemplateReference(reference) {
  const note = String(reference.nota || '').trim().toLowerCase();
  const url = String(reference.url || '').split('?')[0].toLowerCase();
  const archivo = String(reference.archivo || '').toLowerCase();
  return note === HTML_TEMPLATE_NOTE.toLowerCase() ||
    url.endsWith('.html') ||
    archivo.startsWith('data:text/html');
}

async function handleAuxiliaryFiles(event) {
  const input = event.target;
  const files = input?.files ? Array.from(input.files) : [];
  if (input) input.value = '';
  if (!files.length) return;

  errorMsg.value = '';
  isProcessingFiles.value = true;
  try {
    const results = await Promise.all(files.map(async (file) => {
      try {
        return {
          nota: '',
          archivo: await prepareAuxiliaryFile(file),
          nombre: file.name
        };
      } catch (error) {
        console.error(`Error al procesar ${file.name}:`, error);
        return null;
      }
    }));
    const processed = results.filter(Boolean);
    facturasAuxiliares.value.push(...processed);
    if (processed.length < files.length) {
      errorMsg.value = 'Algunos archivos no pudieron procesarse. Revisa que sean JPG, PNG, WebP o PDF.';
    }
  } finally {
    isProcessingFiles.value = false;
  }
}

function removeAuxiliaryFile(index) {
  facturasAuxiliares.value.splice(index, 1);
}

// Columnas para la tabla de contratos
const contratosColumns = [
  { key: 'num_consecutivo', label: 'Num. Consecutivo' },
  {
    key: 'fecha_inicio',
    label: 'Fecha Inicio',
    cellRenderer: (value) => {
      if (!value) return '';
      const fechaFormateada = value.substring(0, 10);
      return `<span class="px-2 py-1 rounded text-sm">${fechaFormateada}</span>`;
    }
  },
  {
    key: 'fecha_fin',
    label: 'Fecha Fin',
    cellRenderer: (value) => {
      if (!value) return '';
      const fechaFormateada = value.substring(0, 10);
      const fechaActual = new Date();
      const fechaFin = new Date(value);

      // Si la fecha actual es mayor que la fecha fin, fondo rojo (vencido)
      // Si no, fondo verde (vigente)
      const bgColor = fechaActual > fechaFin ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';

      return `<span class="px-2 py-1 rounded text-sm font-medium ${bgColor}">${fechaFormateada}</span>`;
    }
  },
  {
    key: 'ClienteOProveedor',
    label: 'Cliente o Proveedor',
    cellRenderer: (value) => {
      if (!value) return '';
      const bgColor = value === 'Cliente' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800';
      return `<span class="px-2 py-1 rounded text-sm font-medium ${bgColor}">${value}</span>`;
    }
  },
  { key: 'tipoContratoNombre', label: 'Tipo de Contrato' }
];

// Computed para los contratos de la entidad
const contratosData = computed(() => {
  if (!props.entidad || !Array.isArray(props.entidad.contratos)) return [];
  return props.entidad.contratos.map(c => ({
    num_consecutivo: c.num_consecutivo,
    fecha_inicio: c.fecha_inicio ? c.fecha_inicio.split('T')[0] : '',
    fecha_fin: c.fecha_fin ? c.fecha_fin.split('T')[0] : '',
    clasificacion: c.clasificacion || '',
    ClienteOProveedor: c.ClienteOProveedor || '',
    entidadNombre: props.entidad.nombre || '',
    tipoContratoNombre: c.tipoContrato?.nombre || ''
  }));
});

const contratosTotal = computed(() => contratosData.value.length);
const contratosPage = ref(1);
const contratosPerPage = 10;

const handleContratosPageChange = (newPage) => {
  contratosPage.value = newPage;
};
</script> 