<template>
  <Modal :show="modelValue" @close="onRequestClose" size="2xl">
    <template #title>
      <h3 class="text-lg font-semibold text-gray-900">
        {{ isViewing ? 'Detalles de la Entrada' : 'Nueva Entrada' }}
      </h3>
    </template>

    <template #content>
        <div ref="contentWrapper" :class="['transition-opacity', isLoading && 'pointer-events-none opacity-50']">
        <!-- Blocking loading overlay while submitting -->
        <div v-if="isLoading" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div class="bg-white rounded-lg p-8 shadow-xl flex flex-col items-center gap-4">
            <div class="w-12 h-12 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
            <p class="text-gray-700 font-medium">{{ loadingMessage }}</p>
          </div>
        </div>
      <div v-if="message" class="mb-4">
        <MessageBanner :title="message.title" :description="message.description" :type="message.type" @close="message = null" />
      </div>
      <div v-if="confirmVisible" class="mb-4">
        <ConfirmBanner
          :title="`¿Actualizar costo del producto ${confirmInfo.nombre_producto}?`"
          :description="`Costo actual: CUP ${Number(confirmInfo.currentCosto).toFixed(5)} - USD ${Number(confirmInfo.currentCostoUsd).toFixed(5)}.\nCosto sugerido: CUP ${Number(confirmInfo.suggestedCosto).toFixed(5)} - USD ${Number(confirmInfo.suggestedCostoUsd).toFixed(5)}.\nExistencia actual: ${confirmInfo.existingQty}, entrada: ${confirmInfo.entryQty}.`"
          :icon="''"
          type="warning"
          @confirm="applyProductUpdate"
          @close="closeConfirmNoUpdate"
        />
      </div>
      <div v-if="isViewing" class="space-y-6">
        <!-- Vista sólo lectura (igual a anterior) -->
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-900 mb-3">Información del Producto</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Nombre</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.producto?.nombre || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Unidad de Medida</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.producto?.unidadMedida || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Tipo de Producto</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.producto?.tipoProducto || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Precio Unitario</label>
              <p class="mt-1 text-sm text-gray-900">${{ Number(entrada.producto?.precio || 0).toFixed(5) }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Costo USD</label>
              <p class="mt-1 text-sm text-gray-900">${{ Number(entrada.producto?.costo_usd || 0).toFixed(5) }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Existencia Actual</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.producto?.cantidadExistencia || 0 }}</p>
            </div>
          </div>
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700">Nota del Producto</label>
            <p class="mt-1 text-sm text-gray-900">{{ entrada.producto?.nota || 'Sin nota' }}</p>
          </div>
        </div>
        <div class="bg-blue-50 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-900 mb-3">Información de la Entrada</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Cantidad Entrada</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.cantidadEntrada }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Costo</label>
              <p class="mt-1 text-sm text-gray-900">${{ Number(entrada.costo || 0).toFixed(5) }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Costo USD</label>
              <p class="mt-1 text-sm text-gray-900">${{ Number(entrada.costo_usd || entrada.producto?.costo_usd || 0).toFixed(5) }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Total</label>
              <p class="mt-1 text-sm font-semibold text-gray-900">${{ (Number(entrada.cantidadEntrada) * Number(entrada.producto?.precio || 0)).toFixed(5) }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Fecha</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.fecha ? new Date(entrada.fecha).toLocaleDateString('es-ES') : 'N/A' }}</p>
            </div>
          </div>
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700">Nota de la Entrada</label>
            <p class="mt-1 text-sm text-gray-900">{{ entrada.nota || 'Sin nota' }}</p>
          </div>
        </div>

        <!-- Información del Contrato -->
        <div v-if="entrada.contrato" class="bg-green-50 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-900 mb-3">Información del Contrato</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Número Consecutivo</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.contrato?.num_consecutivo || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Cliente o Proveedor</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.contrato?.ClienteOProveedor || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Fecha Inicio</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.contrato?.fecha_inicio ? new Date(entrada.contrato.fecha_inicio).toLocaleDateString('es-ES') : 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Fecha Fin</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.contrato?.fecha_fin ? new Date(entrada.contrato.fecha_fin).toLocaleDateString('es-ES') : 'N/A' }}</p>
            </div>
          </div>
          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700">Nota del Contrato</label>
            <p class="mt-1 text-sm text-gray-900">{{ entrada.contrato?.nota || 'Sin nota' }}</p>
          </div>
        </div>

        <!-- Información de Factura (si existe) -->
        <div v-if="entrada.factura" class="bg-yellow-50 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-900 mb-3">Información de Factura</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Número Consecutivo</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.factura?.num_consecutivo || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Estado</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.factura?.estado || 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Fecha</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.factura?.fecha ? new Date(entrada.factura.fecha).toLocaleDateString('es-ES') : 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Importe Total</label>
              <p class="mt-1 text-sm text-gray-900">${{ Number(entrada.factura?.suma_general || 0).toFixed(5) }}</p>
            </div>
          </div>
        </div>

        <!-- Información de Timestamps -->
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-900 mb-3">Información del Sistema</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Creado</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.createdAt ? new Date(entrada.createdAt).toLocaleString('es-ES') : 'N/A' }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Última Actualización</label>
              <p class="mt-1 text-sm text-gray-900">{{ entrada.updatedAt ? new Date(entrada.updatedAt).toLocaleString('es-ES') : 'N/A' }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-6">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Entidad (opcional)</label>
            <SelectSearchAPI
              v-model="groupForm.id_entidad"
              endpoint="/entidad/filter/1/10"
              method="POST"
              search-key="nombre"
              label-key="nombre"
              value-key="id_entidad"
              placeholder="Buscar entidad..."
              :initial-label="entrada.entidad?.nombre || ''"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Nota del grupo</label>
            <input
              v-model="groupForm.nota"
              type="text"
              class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Nota general para estas entradas..."
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Fecha de las entradas</label>
            <input
              v-model="groupForm.fecha"
              type="date"
              class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <section
          v-for="(entry, index) in groupedEntries"
          :key="entry.key"
          class="space-y-4 rounded-lg border border-gray-200 p-4"
        >
          <div class="flex items-center justify-between">
            <h4 class="font-semibold text-gray-800">Producto {{ index + 1 }}</h4>
            <button
              v-if="groupedEntries.length > 1"
              type="button"
              class="rounded px-3 py-1 text-sm text-red-700 hover:bg-red-50"
              @click="removeGroupedEntry(index)"
            >
              Quitar
            </button>
          </div>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Producto</label>
              <SelectSearchAPI
                v-model="entry.id_producto"
                endpoint="/Producto/filterProductos/1/10"
                method="POST"
                search-key="nombre"
                label-key="nombre"
                value-key="id_producto"
                placeholder="Buscar producto..."
                :initial-label="entry.producto?.nombre || ''"
                @producto-seleccionado="onGroupedProductSelected(entry, $event)"
              />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Cantidad</label>
              <input v-model.number="entry.cantidadEntrada" type="text" inputmode="decimal" class="w-full rounded-lg border border-gray-300 px-4 py-2" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Costo</label>
              <input :value="entry.costo" type="number" step="any" class="w-full rounded-lg border border-gray-300 px-4 py-2" @input="onGroupedCostoInput(entry, $event)" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Costo USD</label>
              <input :value="entry.costo_usd" type="number" step="any" class="w-full rounded-lg border border-gray-300 px-4 py-2" @input="onGroupedCostoUsdInput(entry, $event)" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-gray-700">Costo × cantidad</label>
              <input :value="groupedEntryTotals(entry)" type="text" readonly class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-gray-700" />
            </div>
          </div>
          <p v-if="entry.producto" class="text-sm text-gray-600">
            Existencia: {{ entry.producto.cantidadExistencia || 0 }} · {{ entry.producto.unidadMedida || '' }} · {{ entry.producto.tipoProducto || '' }}
          </p>
        </section>

        <button type="button" class="rounded-lg bg-gray-100 px-4 py-2 text-sm hover:bg-gray-200" @click="addGroupedEntry">
          Agregar otro producto
        </button>
        <div v-if="errorList.length" class="rounded border border-red-200 bg-red-50 p-3 text-red-700">
          <div v-for="(e, idx) in errorList" :key="idx">{{ e }}</div>
        </div>
      </div>

      </div>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <button v-if="!isViewing" @click="onSubmit" :disabled="isLoading" class="px-4 py-2 bg-primary text-neutral rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all">{{ isLoading ? 'Creando...' : (pendingInventorySync ? 'Reintentar registro' : 'Crear entradas') }}</button>
        <button @click="onRequestClose" :disabled="isLoading" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed">Cerrar</button>
      </div>
    </template>
  </Modal>
</template>

<script setup>
import { ref, reactive, watch, computed, nextTick } from 'vue';
import Modal from '@/components/Modal.vue';
import SelectSearchAPI from '@/components/SelectSearchAPI.vue';
import ConfirmBanner from '@/components/ConfirmBanner.vue';
import MessageBanner from '@/components/MessageBanner.vue';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  entrada: { type: Object, default: () => ({}) },
  isViewing: { type: Boolean, default: true },
  // Optional: function that will be called to create the entrada.
  // Should return the created entrada object on success.
  submitHandler: { type: Function, required: false }
});

const emit = defineEmits(['update:modelValue', 'submit', 'success']);

let groupedEntryKey = 0;
const form = reactive({ id_producto: null, cantidadEntrada: null, nota: '', fecha: '', costo: null, costo_usd: null });
const groupForm = reactive({ id_entidad: null, nota: '', fecha: '' });
const groupedEntries = ref([createGroupedEntry()]);
const selectedProducto = ref(null);
const errorList = ref([]);
const isLoading = ref(false);
const loadingMessage = ref('Procesando, espere...');
const pendingInventorySync = ref(null);
const pendingCostConfirmations = ref([]);
const postCreateWarnings = ref([]);

// confirm banner state
const confirmVisible = ref(false);
const confirmInfo = reactive({
  id_producto: null,
  nombre_producto: '',
  currentCosto: 0,
  currentCostoUsd: 0,
  suggestedCosto: 0,
  suggestedCostoUsd: 0,
  existingQty: 0,
  entryQty: 0
});

// message banner state
const message = ref(null); // { title, description, type }
const contentWrapper = ref(null);

const cambioMoneda = ref(1);

function createGroupedEntry() {
  return {
    key: ++groupedEntryKey,
    id_producto: null,
    cantidadEntrada: null,
    costo: null,
    costo_usd: null,
    producto: null
  };
}

const isAdmin = computed(() => {
  try {
    const usuarioStr = localStorage.getItem('usuario');
    if (!usuarioStr) return false;
    const usuario = JSON.parse(usuarioStr);
    const rawRole = usuario && (usuario.rol || usuario.role || (usuario.perfil && usuario.perfil.rol) || (usuario.profile && usuario.profile.role)) ? (usuario.rol || usuario.role || (usuario.perfil && usuario.perfil.rol) || (usuario.profile && usuario.profile.role)) : null;
    if (!rawRole) return false;
    return String(rawRole).trim().toLowerCase() === 'admin';
  } catch (e) {
    return false;
  }
});

const totalCUP = computed(() => {
  const q = Number(form.cantidadEntrada) || 0;
  const c = Number(form.costo) || 0;
  return (q * c).toFixed(5);
});

const totalUSD = computed(() => {
  const q = Number(form.cantidadEntrada) || 0;
  const cu = Number(form.costo_usd) || 0;
  return (q * cu).toFixed(5);
});

watch(() => props.entrada, (val) => {
  if (val && Object.keys(val).length) {
    const entries = Array.isArray(val.entradas) ? val.entradas : null;
    if (entries) {
      const firstEntry = entries[0] || {};
      groupForm.id_entidad = val.id_entidad ?? val.entidad?.id_entidad ?? null;
      groupForm.nota = val.nota || '';
      groupForm.fecha = firstEntry.fecha ? firstEntry.fecha.substring(0, 10) : '';
      groupedEntries.value = entries.map((entry) => ({
        ...createGroupedEntry(),
        id_producto: entry.id_producto ?? entry.producto?.id_producto ?? null,
        cantidadEntrada: entry.cantidadEntrada ?? null,
        costo: entry.costo ?? entry.producto?.costo ?? null,
        costo_usd: entry.costo_usd ?? entry.producto?.costo_usd ?? null,
        producto: entry.producto || null
      }));
      if (!groupedEntries.value.length) groupedEntries.value = [createGroupedEntry()];
    } else {
      const entrada = val.entrada || val.data?.entrada || val;
      form.id_producto = entrada.id_producto || entrada.producto?.id_producto || null;
      form.cantidadEntrada = entrada.cantidadEntrada ?? null;
      form.nota = entrada.nota || val.nota || val.entradaLista?.nota || '';
      form.fecha = entrada.fecha ? entrada.fecha.substring(0, 10) : '';
      form.costo = entrada.costo != null ? entrada.costo : (entrada.producto?.costo != null ? entrada.producto.costo : null);
      form.costo_usd = entrada.costo_usd != null ? entrada.costo_usd : (entrada.producto?.costo_usd != null ? entrada.producto.costo_usd : null);
      selectedProducto.value = entrada.producto || null;
      resetGroupedForm();
    }
  } else {
    form.id_producto = null;
    form.cantidadEntrada = null;
    form.nota = '';
    form.fecha = '';
    form.costo = null;
    form.costo_usd = null;
    selectedProducto.value = null;
    resetGroupedForm();
  }
}, { immediate: true });

function onProductoSeleccionado(producto) {
  selectedProducto.value = producto;
  // prefill costo/costo_usd from producto but do NOT trigger conversions
  form.costo = producto?.costo != null ? producto.costo : null;
  form.costo_usd = producto?.costo_usd != null ? producto.costo_usd : null;
}

function resetGroupedForm() {
  groupForm.id_entidad = null;
  groupForm.nota = '';
  groupForm.fecha = '';
  groupedEntries.value = [createGroupedEntry()];
  pendingCostConfirmations.value = [];
  postCreateWarnings.value = [];
}

function addGroupedEntry() {
  groupedEntries.value.push(createGroupedEntry());
}

function removeGroupedEntry(index) {
  if (groupedEntries.value.length > 1) groupedEntries.value.splice(index, 1);
}

function onGroupedProductSelected(entry, producto) {
  entry.producto = producto;
  entry.costo = producto?.costo ?? null;
  entry.costo_usd = producto?.costo_usd ?? null;
}

function groupedEntryTotals(entry) {
  const quantity = Number(entry.cantidadEntrada) || 0;
  const cost = Number(entry.costo) || 0;
  const costUsd = Number(entry.costo_usd) || 0;
  return `CUP: ${(quantity * cost).toFixed(5)} - USD: ${(quantity * costUsd).toFixed(5)}`;
}

function onGroupedCostoInput(entry, event) {
  const value = event.target.value;
  entry.costo = value;
  if (value === '') return;
  const amount = Number(value);
  if (!Number.isFinite(amount) || !cambioMoneda.value) return;
  entry.costo_usd = (amount / cambioMoneda.value).toFixed(5);
}

function onGroupedCostoUsdInput(entry, event) {
  const value = event.target.value;
  entry.costo_usd = value;
  if (value === '') return;
  const amount = Number(value);
  if (!Number.isFinite(amount) || !cambioMoneda.value) return;
  entry.costo = (amount * cambioMoneda.value).toFixed(5);
}

async function onSubmit() {
  errorList.value = [];
  if (pendingInventorySync.value) {
    isLoading.value = true;
    try {
      await finishCreatedEntries(pendingInventorySync.value);
    } catch (e) {
      console.error('Error registrando entradas en inventario:', e);
      errorList.value.push(e.message || 'No se pudo completar el registro de las entradas');
      isLoading.value = false;
    }
    return;
  }

  if (!groupedEntries.value.length) errorList.value.push('Agrega al menos una entrada');
  groupedEntries.value.forEach((entry, index) => {
    if (!entry.id_producto) errorList.value.push(`Producto ${index + 1}: debe seleccionar un producto`);
    if (entry.cantidadEntrada == null || Number(entry.cantidadEntrada) <= 0) {
      errorList.value.push(`Producto ${index + 1}: la cantidad debe ser mayor que 0`);
    }
    if (entry.costo !== null && entry.costo !== '' && !Number.isFinite(Number(entry.costo))) {
      errorList.value.push(`Producto ${index + 1}: el costo no es válido`);
    }
    if (entry.costo_usd !== null && entry.costo_usd !== '' && !Number.isFinite(Number(entry.costo_usd))) {
      errorList.value.push(`Producto ${index + 1}: el costo USD no es válido`);
    }
  });
  if (!groupForm.fecha) errorList.value.push('Debe seleccionar la fecha de las entradas');
  if (errorList.value.length) return;

  const entriesForConfirmation = groupedEntries.value.map((entry) => ({
    id_producto: Number(entry.id_producto),
    cantidadEntrada: Number(entry.cantidadEntrada),
    costo: Number(entry.costo) || 0,
    costo_usd: Number(entry.costo_usd) || 0,
    nota: groupForm.nota || '',
    fecha: `${groupForm.fecha}T00:00:00.000Z`
  }));
  const payload = {
    ...(groupForm.id_entidad ? { id_entidad: Number(groupForm.id_entidad) } : {}),
    nota: groupForm.nota || '',
    entradas: entriesForConfirmation
  };
  
  // If a submitHandler prop is provided, call it and wait for the created entrada
  if (props.submitHandler && typeof props.submitHandler === 'function') {
    try {
      isLoading.value = true;
      loadingMessage.value = 'Creando entradas...';
      const created = await props.submitHandler(payload);
      pendingInventorySync.value = {
        created,
        submittedEntries: entriesForConfirmation,
        updates: null,
        nextUpdateIndex: 0
      };
      await finishCreatedEntries(pendingInventorySync.value);
    } catch (e) {
      console.error('Error en onSubmit:', e);
      errorList.value.push(e.message || 'Error al crear o registrar la entrada');
      isLoading.value = false;
    }
    return;
  }

  // Default behavior: emit submit and let parent handle creation
  emit('submit', payload);
}

async function finishCreatedEntries(pending) {
  if (!pending.updates) {
    pending.updates = buildSubsoftwareUpdates(pending.created, pending.submittedEntries);
  }

  const config = useRuntimeConfig();
  while (pending.nextUpdateIndex < pending.updates.length) {
    const updateIndex = pending.nextUpdateIndex;
    const update = pending.updates[updateIndex];
    loadingMessage.value = `Registrando entradas en inventario (${updateIndex + 1} de ${pending.updates.length})...`;

    let response;
    try {
      response = await fetch(`${config.public.backendHost}/subsoftware/${update.id_producto}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': localStorage.getItem('token'),
          'Accept': 'application/json'
        },
        body: JSON.stringify(update.body)
      });
    } catch (error) {
      throw new Error(`La entrada fue creada, pero falló la actualización del inventario para el producto ${update.id_producto}: ${error.message || 'error de conexión'}`);
    }

    if (!response.ok) {
      throw new Error(`La entrada fue creada, pero no se pudo actualizar el inventario del producto ${update.id_producto} (HTTP ${response.status}).`);
    }
    pending.nextUpdateIndex += 1;
  }

  const createdEntries = getGroupedCreatedEntries(pending.created, pending.submittedEntries);
  pendingInventorySync.value = null;
  pendingCostConfirmations.value = aggregateEntriesByProduct(createdEntries);
  postCreateWarnings.value = [];
  loadingMessage.value = 'Finalizando las entradas...';
  await processNextCostConfirmation();
}

function getCreatedEntryRows(created) {
  let current = created;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) {
      if (current.length === 1 && Array.isArray(current[0]?.entradas)) return current[0].entradas;
      return current;
    }
    if (!current || typeof current !== 'object') return null;

    for (const key of ['entradas', 'lista_entrada', 'listaEntrada']) {
      if (Array.isArray(current[key])) return current[key];
    }
    current = current.data ?? current.entradaLista ?? current.lista ?? current.resultado ?? null;
  }
  return null;
}

function buildSubsoftwareUpdates(created, submittedEntries) {
  const returnedEntries = getCreatedEntryRows(created);
  if (!returnedEntries || returnedEntries.length !== submittedEntries.length) {
    throw new Error('Las entradas fueron creadas, pero la respuesta no contiene todas las entradas individuales necesarias para actualizar el inventario.');
  }

  const usedRows = new Set();
  return submittedEntries.map((submitted, index) => {
    const getEntry = (row) => row?.entrada ?? row;
    const getProductId = (row) => {
      const entry = getEntry(row);
      return entry?.id_producto ?? row?.id_producto ?? entry?.producto?.id_producto;
    };
    const productId = Number(submitted.id_producto);
    const matchingIndex = returnedEntries.findIndex((row, rowIndex) => (
      !usedRows.has(rowIndex) &&
      getProductId(row) != null &&
      Number(getProductId(row)) === productId
    ));
    let rowIndex = matchingIndex;
    if (rowIndex < 0) {
      rowIndex = !usedRows.has(index) && getProductId(returnedEntries[index]) == null
        ? index
        : returnedEntries.findIndex((row, currentIndex) => !usedRows.has(currentIndex) && getProductId(row) == null);
    }
    if (rowIndex < 0) {
      throw new Error(`Las entradas fueron creadas, pero no se pudo asociar la entrada individual con el producto ${productId}.`);
    }

    const returnedEntry = returnedEntries[rowIndex];
    const createdEntry = getEntry(returnedEntry);
    const idEntrada = Number(createdEntry?.id_entrada ?? returnedEntry?.id_entrada);
    if (!Number.isFinite(idEntrada) || idEntrada <= 0) {
      throw new Error(`Las entradas fueron creadas, pero no se encontró el ID de la entrada para el producto ${productId}.`);
    }
    usedRows.add(rowIndex);

    return {
      id_producto: productId,
      body: {
        tipo: 'entrada',
        cantidad: Number(submitted.cantidadEntrada) || 0,
        id_tipo: idEntrada
      }
    };
  });
}

function getGroupedCreatedEntries(created, submittedEntries) {
  const responseData = created?.data ?? created;
  const returnedEntries = Array.isArray(responseData)
    ? responseData
    : responseData?.entradas ||
      responseData?.entradaLista?.entradas ||
      responseData?.lista?.entradas;
  if (!Array.isArray(returnedEntries) || !returnedEntries.length) return submittedEntries;
  return submittedEntries.map((submitted, index) => ({
    ...submitted,
    ...(returnedEntries[index]?.entrada || returnedEntries[index] || {}),
    id_producto: returnedEntries[index]?.id_producto ?? submitted.id_producto
  }));
}

function aggregateEntriesByProduct(entries) {
  const grouped = new Map();
  entries.forEach((entry) => {
    const productId = entry.id_producto;
    const key = String(productId);
    const quantity = Number(entry.cantidadEntrada) || 0;
    const cost = Number(entry.costo) || 0;
    const costUsd = Number(entry.costo_usd) || 0;
    const current = grouped.get(key) || {
      ...entry,
      id_producto: productId,
      cantidadEntrada: 0,
      weightedCost: 0,
      weightedCostUsd: 0
    };
    current.cantidadEntrada += quantity;
    current.weightedCost += quantity * cost;
    current.weightedCostUsd += quantity * costUsd;
    grouped.set(key, current);
  });
  return [...grouped.values()].map((entry) => ({
    ...entry,
    costo: entry.cantidadEntrada ? entry.weightedCost / entry.cantidadEntrada : 0,
    costo_usd: entry.cantidadEntrada ? entry.weightedCostUsd / entry.cantidadEntrada : 0
  }));
}

async function processNextCostConfirmation() {
  const nextEntry = pendingCostConfirmations.value.shift();
  if (!nextEntry) {
    const description = postCreateWarnings.value.length
      ? `Entradas creadas. ${postCreateWarnings.value.join(' ')}`
      : 'Entradas agregadas con éxito.';
    emit('success', {
      title: 'Entradas creadas',
      description
    });
    emit('update:modelValue', false);
    return;
  }
  isLoading.value = true;
  await handlePostCreate(nextEntry);
  if (!confirmVisible.value) await processNextCostConfirmation();
}

async function handlePostCreate(createdEntrada) {
  // Fetch product data to compute weighted average
  const id = createdEntrada.id_producto || form.id_producto;
  if (!id) {
    postCreateWarnings.value.push('No se pudo obtener el ID de un producto y no se calculó su costo promedio.');
    isLoading.value = false;
    return;
  }

  const config = useRuntimeConfig();
  const token = localStorage.getItem('token');

  // Try common GET endpoints to retrieve product
  const tryUrls = [
    `${config.public.backendHost}/Producto/getProducto/${id}`,
    `${config.public.backendHost}/Producto/${id}`,
    `${config.public.backendHost}/Producto/Get/${id}`
  ];

  let prod = null;
  for (const u of tryUrls) {
    try {
      const res = await fetch(u, { method: 'GET', headers: { Authorization: token, Accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        // Handle both direct object and wrapped { data: {...} } responses
        prod = data && data.data ? data.data : data;
        if (prod) break;
      } else {
        console.log(`Respuesta no ok: ${res.status}`);
      }
    } catch (e) {
      console.log(`Error en obtener producto desde ${u}:`, e);
    }
  }

  if (!prod) {
    postCreateWarnings.value.push(`No se pudieron obtener los datos del producto ${id}; no se actualizó su costo promedio.`);
    isLoading.value = false;
    return;
  }

  // Determine existing and entry costs/quantities
  // IMPORTANTE: Primero calculamos entryQty para poder restar de la existencia
  const entryQty = Number(createdEntrada.cantidadEntrada != null ? createdEntrada.cantidadEntrada : form.cantidadEntrada) || 0;
  
  // La cantidad de existencia que obtenemos ya incluye la entrada, así que restamos la entrada para obtener la cantidad ANTES
  const existingQty = (Number(prod.cantidadExistencia) || 0) - entryQty;
  const existingCosto = Number(prod.costo) || 0;
  const existingCostoUsd = Number(prod.costo_usd) || 0;

  const entryCosto = Number(createdEntrada.costo != null ? createdEntrada.costo : form.costo) || 0;
  const entryCostoUsd = Number(createdEntrada.costo_usd != null ? createdEntrada.costo_usd : form.costo_usd) || 0;

  const combinedQty = existingQty + entryQty;
  const suggestedCosto = combinedQty > 0 ? ((existingQty * existingCosto + entryQty * entryCosto) / combinedQty) : entryCosto;
  const suggestedCostoUsd = combinedQty > 0 ? ((existingQty * existingCostoUsd + entryQty * entryCostoUsd) / combinedQty) : entryCostoUsd;

  // populate confirm info and show banner
  confirmInfo.id_producto = id;
  confirmInfo.nombre_producto = prod.nombre || `Producto ${id}`;
  confirmInfo.currentCosto = existingCosto;
  confirmInfo.currentCostoUsd = existingCostoUsd;
  confirmInfo.suggestedCosto = suggestedCosto;
  confirmInfo.suggestedCostoUsd = suggestedCostoUsd;
  confirmInfo.existingQty = existingQty;
  confirmInfo.entryQty = entryQty;

  // Show the confirmation banner and reduce loading
  confirmVisible.value = true;
  isLoading.value = false;
}

// When confirm banner appears, scroll modal content to top so banner is visible
watch(confirmVisible, async (val) => {
  if (val) {
    await nextTick();
    try {
      // The wrapper is direct child of Modal's scrollable container
      const wrapper = contentWrapper.value;
      const scrollContainer = wrapper && wrapper.parentElement ? wrapper.parentElement : null;
      if (scrollContainer && typeof scrollContainer.scrollTo === 'function') {
        scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (wrapper && typeof wrapper.scrollIntoView === 'function') {
        wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (e) {
      // ignore
    }
  }
});

function onRequestClose() {
  // prevent closing when confirm prompt is visible
  if (isLoading.value || confirmVisible.value) return;
  emit('update:modelValue', false);
}

async function applyProductUpdate() {
  const id = confirmInfo.id_producto;
  if (!id) {
    await processNextCostConfirmation();
    return;
  }
  const config = useRuntimeConfig();
  const token = localStorage.getItem('token');
  const body = {
    costo: Number(confirmInfo.suggestedCosto).toFixed(5),
    costo_usd: Number(confirmInfo.suggestedCostoUsd).toFixed(5)
  };
  try {
    isLoading.value = true;
    const url = `${config.public.backendHost}/Producto/updateProducto/${id}`;
    const res = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: token, Accept: 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) {
      // ignore update failure but notify user
      message.value = { title: 'Actualización fallida', description: 'No se pudo actualizar el costo del producto.', type: 'warning' };
      postCreateWarnings.value.push(`No se pudo actualizar el costo promedio del producto ${confirmInfo.nombre_producto}.`);
    } else {
      message.value = { title: 'Producto actualizado', description: 'Se actualizó el costo del producto con el nuevo costo promedio.', type: 'success' };
    }
  } catch (e) {
    message.value = { title: 'Error', description: e.message || 'Error al actualizar producto', type: 'error' };
    postCreateWarnings.value.push(`No se pudo actualizar el costo promedio del producto ${confirmInfo.nombre_producto}.`);
  } finally {
    confirmVisible.value = false;
    isLoading.value = false;
    await processNextCostConfirmation();
  }
}

async function closeConfirmNoUpdate() {
  confirmVisible.value = false;
  await processNextCostConfirmation();
}

// load cambio_moneda when modal opens
watch(() => props.modelValue, (open) => {
  if (open) {
    try {
      const cfg = localStorage.getItem('config');
      if (cfg) {
        const parsed = JSON.parse(cfg);
        if (parsed && parsed.cambio_moneda) cambioMoneda.value = Number(parsed.cambio_moneda) || 1;
      }
    } catch (e) {
      cambioMoneda.value = 1;
    }

    if (!props.isViewing) {
      form.id_producto = null;
      form.cantidadEntrada = null;
      form.nota = '';
      form.fecha = '';
      form.costo = null;
      form.costo_usd = null;
      selectedProducto.value = null;
      errorList.value = [];
      resetGroupedForm();
    }
  } else {
    errorList.value = [];
  }
}, { immediate: false });

function onCostoInput(e) {
  const val = e.target.value;
  form.costo = val;
  if (!val) return;
  const n = Number(val);
  if (isNaN(n) || !cambioMoneda.value) return;
  form.costo_usd = (n / cambioMoneda.value).toFixed(5);
}

function onCostoUsdInput(e) {
  const val = e.target.value;
  form.costo_usd = val;
  if (!val) return;
  const n = Number(val);
  if (isNaN(n) || !cambioMoneda.value) return;
  form.costo = (n * cambioMoneda.value).toFixed(5);
}
</script>

