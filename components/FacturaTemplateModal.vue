<template>
  <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-lg bg-white p-6">
      <div class="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold text-gray-800">Generar factura de ejemplo</h2>
          <p class="text-sm text-gray-600">{{ entidad.nombre }}</p>
        </div>
        <button
          type="button"
          class="text-gray-500 hover:text-gray-800"
          aria-label="Cerrar"
          @click="close"
        >
          <span class="text-2xl">&times;</span>
        </button>
      </div>

      <section class="mb-5">
        <h3 class="mb-2 font-semibold text-gray-800">Referencias guardadas en la entidad</h3>
        <p v-if="isLoadingReferences" class="text-sm text-blue-700">Cargando imágenes de la entidad...</p>
        <p v-else-if="!references.length" class="text-sm text-gray-600">
          Esta entidad todavía no tiene imágenes auxiliares.
        </p>
        <ul v-if="references.length" class="space-y-3">
          <li v-for="(reference, index) in references" :key="`${reference.url}-${index}`" class="grid grid-cols-1 gap-3 rounded border p-3 md:grid-cols-[140px_1fr_auto] md:items-center">
            <img
              v-if="reference.isImage"
              :src="reference.archivo"
              :alt="reference.nota || `Referencia ${index + 1}`"
              class="h-28 w-full rounded bg-gray-50 object-contain"
            />
            <div v-else class="flex h-28 items-center justify-center rounded bg-gray-50 text-sm text-gray-500">
              Documento no visualizable
            </div>
            <div class="min-w-0 space-y-2 text-sm">
              <label class="block">
                <span class="mb-1 block font-medium text-gray-700">Nota de la imagen</span>
                <input
                  :value="reference.nota"
                  type="text"
                  maxlength="500"
                  class="w-full rounded border border-gray-300 px-3 py-2"
                  :disabled="isReferenceBusy || hasLoadErrors"
                  @change="updateReferenceNote(index, $event.target.value)"
                />
              </label>
              <p class="break-all">
                <strong>URL:</strong>
                <a v-if="reference.url" :href="reference.url" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">
                  {{ reference.url }}
                </a>
                <span v-else class="text-red-600">No disponible</span>
              </p>
              <p v-if="reference.loadError" class="text-red-600">{{ reference.loadError }}</p>
              <p v-else-if="!reference.isImage" class="text-gray-500">Este archivo no se adjuntará como imagen a la IA.</p>
            </div>
            <button
              type="button"
              class="rounded px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-50"
              :disabled="isReferenceBusy || hasLoadErrors"
              @click="removeReference(index)"
            >
              Eliminar
            </button>
          </li>
        </ul>
        <p v-if="hasLoadErrors" class="mt-2 text-sm text-red-600">
          No se pueden modificar las imágenes hasta que todas las referencias existentes se carguen correctamente.
        </p>
        <label class="mt-3 inline-flex cursor-pointer items-center rounded-lg bg-gray-100 px-4 py-2 text-sm hover:bg-gray-200" :class="{ 'pointer-events-none opacity-50': isReferenceBusy || hasLoadErrors }">
          Agregar imágenes
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            class="hidden"
            :disabled="isReferenceBusy || hasLoadErrors"
            @change="addImages"
          />
        </label>
        <p v-if="referencesHaveChanges && !isSavingReferences" class="mt-2 text-sm text-amber-700">
          Hay cambios sin guardar. Las imágenes se enviarán a la API al generar la vista previa.
        </p>
      </section>

      <section v-if="savedTemplate" class="mb-4 rounded border border-indigo-200 bg-indigo-50 p-3 text-sm">
        <p class="font-medium text-indigo-900">Esta entidad tiene un modelo HTML guardado.</p>
        <p v-if="savedTemplate.url" class="break-all text-indigo-800">URL: {{ savedTemplate.url }}</p>
        <p v-if="savedTemplate.loadError" class="mt-1 text-red-600">{{ savedTemplate.loadError }}</p>
        <p v-else-if="savedTemplate.html" class="mt-1 text-indigo-800">
          Se cargó en la vista previa y se enviará a la IA como base para continuar editándolo.
        </p>
      </section>

      <p v-if="clientConfigWarning" class="mb-3 text-sm text-amber-700" role="status">
        {{ clientConfigWarning }}
      </p>

      <label for="invoice-example-prompt" class="mb-1 block text-sm font-medium text-gray-700">
        Notas o aclaraciones del usuario (opcional)
      </label>
      <textarea
        id="invoice-example-prompt"
        v-model="templatePrompt"
        rows="3"
        maxlength="4000"
        placeholder="Escribe detalles adicionales para la IA. Las instrucciones para crear la factura se aplican automáticamente."
        class="w-full rounded-lg border border-gray-300 px-3 py-2"
        :disabled="isBusy"
      />

      <div class="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          :disabled="isBusy || hasLoadErrors || !canGenerate"
          @click="generateInvoiceExample()"
        >
          {{ isGenerating ? 'Generando vista previa...' : 'Generar vista previa' }}
        </button>
        <button
          v-if="generatedTemplate"
          type="button"
          class="rounded-lg bg-gray-100 px-4 py-2 hover:bg-gray-200"
          @click="downloadTemplate"
        >
          Descargar HTML de ejemplo
        </button>
        <button
          v-if="generatedTemplate"
          type="button"
          class="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800 disabled:opacity-50"
          :disabled="isBusy || hasLoadErrors || referencesHaveChanges"
          @click="saveGeneratedTemplate"
        >
          {{ isSavingTemplate ? 'Guardando HTML...' : (savedTemplate ? 'Actualizar modelo HTML' : 'Guardar modelo HTML') }}
        </button>
      </div>

      <p v-if="errorMessage" class="mt-3 text-sm text-red-600">{{ errorMessage }}</p>
      <p v-if="saveMessage" class="mt-3 text-sm text-green-700">{{ saveMessage }}</p>
      <div v-if="generatedTemplate" class="mt-5">
        <h3 class="mb-2 font-semibold text-gray-800">Vista previa con datos de ejemplo</h3>
        <iframe
          :srcdoc="compiledPreview"
          title="Vista previa de la factura de ejemplo"
          sandbox=""
          referrerpolicy="no-referrer"
          class="h-[680px] w-full rounded-lg border bg-white"
        />
      </div>
    </div>
    <div
      v-if="isSavingReferences || isGenerating"
      class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-4"
      role="status"
      aria-live="polite"
    >
      <div class="flex max-w-sm flex-col items-center rounded-xl bg-white px-8 py-6 text-center shadow-xl">
        <span aria-hidden="true" class="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-700" />
        <p class="font-semibold text-gray-900">
          {{ isSavingReferences ? 'Guardando imágenes en la entidad...' : 'Generando vista previa con la IA...' }}
        </p>
        <p class="mt-2 text-sm text-gray-600">
          {{ isSavingReferences ? 'La IA se solicitará cuando la API devuelva las URLs de las imágenes.' : 'Esto puede tardar unos momentos.' }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const HTML_TEMPLATE_NOTE = '__PACTUM_INVOICE_HTML_TEMPLATE_V1__';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  entidad: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['update:modelValue', 'updated']);
const config = useRuntimeConfig();
const references = ref([]);
const savedTemplate = ref(null);
const referencesHaveChanges = ref(false);
const isLoadingReferences = ref(false);
const isProcessingFiles = ref(false);
const isSavingReferences = ref(false);
const isSavingTemplate = ref(false);
const isGenerating = ref(false);
const errorMessage = ref('');
const saveMessage = ref('');
const generatedTemplate = ref('');
const templatePrompt = ref('');
const clientInvoiceData = ref({
  nombre: '',
  nie: '',
  cuenta_bancaria: '',
  direccion: '',
  telefono: ''
});
const isLoadingClientInvoiceData = ref(false);
const clientConfigWarning = ref('');
const exampleInvoice = {
  numero: 'FAC-EJ-0001',
  fecha: '22/12/2026',
  nota: 'Entrada de ejemplo',
  concepto: 'Entrada de ejemplo',
  cantidad_entradas: 2,
  subtotal: '300.00',
  subtotal_usd: '10.00',
  impuestos: '0.00',
  total: '300.00',
  total_usd: '10.00',
  moneda: 'CUP',
  entradas: [
    { producto: 'Producto de ejemplo A', codigo: 'A001', unidad: 'Unidad', cantidad: 2, costo_unitario: '100.00', costo_usd_unitario: '5.00', subtotal: '200.00', subtotal_usd: '10.00', nota: '', fecha: '22/12/2026' },
    { producto: 'Producto de ejemplo B', codigo: 'B002', unidad: 'Unidad', cantidad: 1, costo_unitario: '100.00', costo_usd_unitario: '0.00', subtotal: '100.00', subtotal_usd: '0.00', nota: '', fecha: '22/12/2026' }
  ]
};
const previewData = computed(() => ({
  entidad: {
    id_entidad: props.entidad.id_entidad || 1,
    nombre: props.entidad.nombre || 'Empresa Ejemplo Ltda.',
    direccion: props.entidad.direccion || 'Avenida Siempre Viva 742',
    telefono: props.entidad.telefono || '555-0100',
    email: props.entidad.email || 'info@empresa-ejemplo.com',
    organismo: props.entidad.organismo || 'Organismo de Ejemplo',
    consecutivo: props.entidad.consecutivo || 'CON-EJ-001',
    tipo_entidad: props.entidad.tipo_entidad || 'proveedor',
    codigo_reo: props.entidad.codigo_reo || 'REO123456',
    codigo_nit: props.entidad.codigo_nit || 'NIT123456789',
    cuenta_bancaria: props.entidad.cuenta_bancaria || '0000-0000-0000'
  },
  cliente: {
    nombre: clientInvoiceData.value.nombre,
    nie: clientInvoiceData.value.nie,
    cuenta_bancaria: clientInvoiceData.value.cuenta_bancaria,
    direccion: clientInvoiceData.value.direccion,
    telefono: clientInvoiceData.value.telefono
  },
  generador: {
    id_usuario: 1,
    nombre: 'Persona que genera la factura',
    nombre_usuario: 'usuario.ejemplo',
    cargo: 'Cargo',
    rol: 'Administración'
  },
  factura: exampleInvoice
}));
const imageReferences = computed(() => references.value.filter((reference) => reference.isImage && reference.archivo));
const hasLoadErrors = computed(() => references.value.some((reference) => reference.loadError) || Boolean(savedTemplate.value?.loadError));
const isBusy = computed(() => isLoadingReferences.value || isLoadingClientInvoiceData.value || isProcessingFiles.value || isSavingReferences.value || isSavingTemplate.value || isGenerating.value);
const isReferenceBusy = computed(() => isLoadingReferences.value || isProcessingFiles.value || isSavingReferences.value || isSavingTemplate.value || isGenerating.value);
const canGenerate = computed(() => imageReferences.value.length > 0 || Boolean(generatedTemplate.value || savedTemplate.value?.html));
const compiledPreview = computed(() => generatedTemplate.value
  ? compileInvoicePreview(generatedTemplate.value, previewData.value, references.value)
  : '');
let referenceLoadId = 0;
let generationRequestId = 0;
let referenceSaveRequestId = 0;
let activeGenerationController = null;
let activeReferenceSaveController = null;

watch(() => props.modelValue, async (isOpen) => {
  const currentLoadId = ++referenceLoadId;
  generationRequestId += 1;
  activeGenerationController?.abort();
  activeGenerationController = null;
  isGenerating.value = false;
  errorMessage.value = '';
  saveMessage.value = '';
  generatedTemplate.value = '';
  references.value = [];
  savedTemplate.value = null;
  referencesHaveChanges.value = false;
  clientInvoiceData.value = {
    nombre: '',
    nie: '',
    cuenta_bancaria: '',
    direccion: '',
    telefono: ''
  };
  clientConfigWarning.value = '';
  if (!isOpen) {
    referenceSaveRequestId += 1;
    activeReferenceSaveController?.abort();
    activeReferenceSaveController = null;
    isSavingReferences.value = false;
    isProcessingFiles.value = false;
    isLoadingReferences.value = false;
    isLoadingClientInvoiceData.value = false;
    return;
  }

  const savedReferences = Array.isArray(props.entidad.facturas_auxiliares)
    ? props.entidad.facturas_auxiliares
    : [];
  if (!savedReferences.length) {
    errorMessage.value = 'Esta entidad no tiene facturas auxiliares guardadas.';
    return;
  }

  isLoadingReferences.value = true;
  const clientDataRequest = loadClientInvoiceData(currentLoadId);
  try {
    const loadedReferences = await Promise.all(savedReferences.map(loadReference));
    await clientDataRequest;
    if (currentLoadId !== referenceLoadId) return;
    const storedTemplate = loadedReferences.find((reference) => reference.isTemplate) || null;
    const loadedImages = loadedReferences.filter((reference) => !reference.isTemplate);
    let nextSavedTemplate = storedTemplate;
    let nextGeneratedTemplate = '';
    if (storedTemplate?.html) {
      const restoredTemplate = restoreTemplateReferenceUrls(storedTemplate.html, loadedImages);
      nextGeneratedTemplate = restoredTemplate;
      nextSavedTemplate = {
        ...storedTemplate,
        archivo: await readBlobAsDataUrl(new Blob([
          serializeTemplateReferenceUrls(restoredTemplate, loadedImages)
        ], { type: 'text/html' })),
        html: restoredTemplate
      };
    }
    if (currentLoadId !== referenceLoadId) return;
    references.value = loadedImages;
    generatedTemplate.value = nextGeneratedTemplate;
    savedTemplate.value = nextSavedTemplate;
    referencesHaveChanges.value = false;
    if (!imageReferences.value.length && !storedTemplate?.html) {
      errorMessage.value = 'No se encontraron imágenes que la IA pueda analizar.';
    }
  } catch (error) {
    console.error('Error al cargar referencias de la entidad:', error);
    if (currentLoadId === referenceLoadId) {
      errorMessage.value = error.message || 'No se pudieron cargar las referencias de la entidad.';
    }
  } finally {
    if (currentLoadId === referenceLoadId) isLoadingReferences.value = false;
  }
});

async function loadClientInvoiceData(requestId) {
  isLoadingClientInvoiceData.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${config.public.backendHost}/config/json`, {
      headers: {
        ...(token ? { Authorization: token } : {}),
        Accept: 'application/json'
      }
    });
    if (!response.ok) {
      throw new Error(`No se pudieron cargar los datos del comprador (${response.status}).`);
    }

    const configuration = await response.json();
    if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) {
      throw new Error('La configuración de facturación tiene un formato inválido.');
    }

    const billingData = configuration.datos_facturacion;
    if (!billingData || typeof billingData !== 'object' || Array.isArray(billingData)) {
      if (requestId === referenceLoadId) {
        clientConfigWarning.value = 'No hay datos del comprador configurados. Puedes agregarlos en Configuración > Datos para facturas.';
      }
      return;
    }

    if (requestId === referenceLoadId) {
      const invoiceClient = {
        nombre: String(billingData.nombre || ''),
        nie: String(billingData.nie || billingData.NIE || ''),
        cuenta_bancaria: String(billingData.cuenta_bancaria || ''),
        direccion: String(billingData.direccion || ''),
        telefono: String(billingData.telefono || '')
      };
      clientInvoiceData.value = invoiceClient;
      if (Object.values(invoiceClient).some((value) => !value.trim())) {
        clientConfigWarning.value = 'Faltan datos del comprador. Completa todos los campos en Configuración > Datos para facturas.';
      }
    }
  } catch (error) {
    console.error('Error al cargar los datos del comprador desde config.json:', error);
    if (requestId === referenceLoadId) {
      clientConfigWarning.value = error.message || 'No se pudieron cargar los datos del comprador.';
    }
  } finally {
    if (requestId === referenceLoadId) isLoadingClientInvoiceData.value = false;
  }
}

async function loadReference(reference) {
  let url = '';
  let archivo = reference.archivo || '';
  let loadError = '';
  let isTemplate = isHtmlTemplateReference(reference);

  try {
    if (reference.url) {
      const backendHost = config.public.backendHost;
      const resolvedUrl = new URL(resolveBackendAssetUrl(reference.url, backendHost));
      url = resolvedUrl.href;
      if (!archivo.startsWith('data:')) {
        const headers = {};
        if (backendHost && resolvedUrl.origin === new URL(backendHost).origin) {
          const token = localStorage.getItem('token');
          if (token) headers.Authorization = token;
        }
        const response = await fetch(resolvedUrl, { headers });
        if (!response.ok) throw new Error(`No se pudo cargar la referencia (${response.status}).`);
        const blob = await response.blob();
        isTemplate = isTemplate || blob.type.includes('text/html');
        archivo = await readBlobAsDataUrl(blob);
      }
    }
  } catch (error) {
    loadError = error.message || 'No se pudo cargar esta imagen.';
  }

  isTemplate = isTemplate || archivo.startsWith('data:text/html');
  return {
    nota: reference.nota || '',
    url,
    archivo,
    nombre: reference.nombre || '',
    isImage: archivo.startsWith('data:image/'),
    isTemplate,
    html: isTemplate && archivo.startsWith('data:') ? dataUrlToText(archivo) : '',
    loadError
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
  return reference.isTemplate === true ||
    note === HTML_TEMPLATE_NOTE.toLowerCase() ||
    url.endsWith('.html') ||
    archivo.startsWith('data:text/html');
}

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToText(dataUrl) {
  const [metadata, content = ''] = dataUrl.split(',', 2);
  if (!metadata.includes(';base64')) return decodeURIComponent(content);
  const binary = atob(content);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
}

function referenceToken(index) {
  return `__PACTUM_AUXILIARY_URL_${index + 1}__`;
}

function serializeTemplateReferenceUrls(template, invoiceReferences) {
  return invoiceReferences.reduce((html, reference, index) => {
    if (!reference.isImage || !reference.url) return html;
    return html.split(reference.url).join(referenceToken(index));
  }, template);
}

function restoreTemplateReferenceUrls(template, invoiceReferences) {
  let html = invoiceReferences.reduce((currentHtml, reference, index) => {
    if (!reference.isImage || !reference.url) return currentHtml;
    return currentHtml.split(referenceToken(index)).join(reference.url);
  }, template);

  const currentImageUrls = invoiceReferences
    .filter((reference) => reference.isImage && reference.url);
  const currentUrlSet = new Set(currentImageUrls.map((reference) => reference.url));
  const embeddedUrls = [...new Set(html.match(/https?:\/\/[^"'<>\\s]+?\.(?:png|jpe?g|gif|webp)(?:\?[^"'<>\\s]*)?/gi) || [])];
  const staleUrlsByDirectory = new Map();

  embeddedUrls.forEach((url) => {
    if (currentUrlSet.has(url)) return;
    try {
      const parsedUrl = new URL(url);
      if (!parsedUrl.pathname.includes('/fotoProductoGalery/facturas_auxiliares/')) return;
      const directory = parsedUrl.pathname.slice(0, parsedUrl.pathname.lastIndexOf('/') + 1);
      const staleUrls = staleUrlsByDirectory.get(directory) || [];
      staleUrls.push(url);
      staleUrlsByDirectory.set(directory, staleUrls);
    } catch {
      // Ignore malformed image URLs; leave them unchanged in the saved template.
    }
  });

  staleUrlsByDirectory.forEach((staleUrls, directory) => {
    const currentUrls = currentImageUrls.filter((reference) => {
      try {
        return new URL(reference.url).pathname.startsWith(directory);
      } catch {
        return false;
      }
    });
    if (staleUrls.length !== currentUrls.length) return;
    staleUrls.forEach((staleUrl, index) => {
      html = html.split(staleUrl).join(currentUrls[index].url);
    });
  });

  return html;
}

function close() {
  emit('update:modelValue', false);
}

async function prepareImageFile(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error(`El formato de ${file.name} no es compatible. Usa JPG, PNG o WebP.`);
  }

  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error(`No se pudo procesar ${file.name}.`);
    context.drawImage(image, 0, 0);
    const losslessPng = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`No se pudo comprimir ${file.name}.`));
      }, 'image/png');
    });
    return await readBlobAsDataUrl(losslessPng.size < file.size ? losslessPng : file);
  } finally {
    image.close();
  }
}

async function addImages(event) {
  const input = event.target;
  const files = input?.files ? Array.from(input.files) : [];
  if (input) input.value = '';
  if (!files.length) return;

  errorMessage.value = '';
  isProcessingFiles.value = true;
  try {
    const addedReferences = await Promise.all(files.map(async (file) => ({
      nota: '',
      nombre: file.name,
      url: '',
      archivo: await prepareImageFile(file),
      isImage: true,
      loadError: ''
    })));
    references.value = [...references.value, ...addedReferences];
    referencesHaveChanges.value = true;
  } catch (error) {
    console.error('Error al procesar imágenes para la factura:', error);
    errorMessage.value = error.message || 'No se pudieron procesar las imágenes seleccionadas.';
  } finally {
    isProcessingFiles.value = false;
  }
}

function removeReference(index) {
  references.value = references.value.filter((_reference, referenceIndex) => referenceIndex !== index);
  referencesHaveChanges.value = true;
}

function updateReferenceNote(index, nota) {
  references.value = references.value.map((reference, referenceIndex) => (
    referenceIndex === index ? { ...reference, nota } : { ...reference }
  ));
  referencesHaveChanges.value = true;
}

async function persistReferences(updatedReferences, templateToSave = savedTemplate.value) {
  if (isReferenceBusy.value) return null;
  const entityId = props.entidad.id_entidad;
  if (!entityId) {
    errorMessage.value = 'No se puede actualizar la entidad porque falta su identificador.';
    return null;
  }

  errorMessage.value = '';
  isSavingReferences.value = true;
  const requestId = ++referenceSaveRequestId;
  const controller = new AbortController();
  activeReferenceSaveController = controller;
  const timeoutId = setTimeout(() => controller.abort(), 60000);
  try {
    const token = localStorage.getItem('token');
    let templateToPersist = templateToSave;
    if (templateToSave?.html) {
      const templateForStorage = serializeTemplateReferenceUrls(templateToSave.html, updatedReferences);
      templateToPersist = {
        ...templateToSave,
        archivo: await readBlobAsDataUrl(new Blob([templateForStorage], { type: 'text/html' }))
      };
    }
    const referencesToSave = [
      ...updatedReferences,
      ...(templateToPersist ? [{ ...templateToPersist, nota: HTML_TEMPLATE_NOTE, isTemplate: true }] : [])
    ];
    const response = await fetch(`${config.public.backendHost}/entidad/UpdateEntidad/${entityId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        Accept: 'application/json'
      },
      signal: controller.signal,
      body: JSON.stringify({
        nombre: props.entidad.nombre,
        direccion: props.entidad.direccion,
        telefono: props.entidad.telefono,
        email: props.entidad.email,
        consecutivo: props.entidad.consecutivo,
        organismo: props.entidad.organismo,
        cuenta_bancaria: props.entidad.cuenta_bancaria,
        tipo_entidad: props.entidad.tipo_entidad,
        codigo_reo: props.entidad.codigo_reo,
        codigo_nit: props.entidad.codigo_nit,
        facturas_auxiliares: referencesToSave.map(({ nota, archivo }) => ({ nota, archivo }))
      })
    });

    let responseData = {};
    try {
      responseData = await response.json();
    } catch (error) {
      if (response.ok) console.error('La API no devolvió JSON al actualizar las imágenes:', error);
    }
    if (!response.ok) {
      const message = responseData.error || responseData.message || `La API respondió ${response.status}.`;
      throw new Error(`No se pudieron guardar las imágenes: ${message}`);
    }

    const returnedReferences = getReturnedReferences(responseData);
    const returnedImages = returnedReferences?.filter((reference) => !isHtmlTemplateReference(reference)) || [];
    const returnedTemplate = returnedReferences?.find(isHtmlTemplateReference);
    const savedImages = updatedReferences.map((reference, index) => {
      const savedReference = returnedImages[index] || {};
      return {
        ...reference,
        nota: savedReference.nota ?? reference.nota,
        url: savedReference.url || reference.url || ''
      };
    });
    const persistedHtml = templateToPersist?.html
      ? restoreTemplateReferenceUrls(templateToPersist.html, savedImages)
      : '';
    const nextSavedTemplate = templateToPersist
      ? {
          ...templateToPersist,
          nota: HTML_TEMPLATE_NOTE,
          url: returnedTemplate?.url || templateToPersist.url || '',
          html: persistedHtml || templateToPersist.html,
          isTemplate: true
        }
      : null;
    references.value = savedImages;
    savedTemplate.value = nextSavedTemplate;
    if (nextSavedTemplate?.html) generatedTemplate.value = nextSavedTemplate.html;
    referencesHaveChanges.value = false;
    emit('updated', {
      id_entidad: entityId,
      facturas_auxiliares: [
        ...savedImages.map(({ nota, url }) => ({ nota, url })),
        ...(nextSavedTemplate ? [{ nota: HTML_TEMPLATE_NOTE, url: nextSavedTemplate.url }] : [])
      ]
    });
    return { references: savedImages, savedTemplate: nextSavedTemplate };
  } catch (error) {
    console.error('Error al actualizar imágenes de la entidad:', error);
    if (requestId === referenceSaveRequestId && props.modelValue) {
      errorMessage.value = error.name === 'AbortError'
        ? 'La actualización de las referencias tardó demasiado. Verifica la conexión e inténtalo de nuevo.'
        : (error.message || 'No se pudieron actualizar las imágenes de la entidad.');
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
    if (requestId === referenceSaveRequestId) {
      isSavingReferences.value = false;
      activeReferenceSaveController = null;
    }
  }
}

function getReturnedReferences(responseData) {
  const entities = [
    responseData,
    responseData?.data,
    responseData?.entidad,
    responseData?.data?.entidad
  ];
  return entities.map((entity) => entity?.facturas_auxiliares).find(Array.isArray) || null;
}

async function saveGeneratedTemplate() {
  if (isBusy.value || !generatedTemplate.value) return;
  errorMessage.value = '';
  saveMessage.value = '';
  isSavingTemplate.value = true;
  let archivo;
  try {
    const templateForStorage = serializeTemplateReferenceUrls(generatedTemplate.value, references.value);
    archivo = await readBlobAsDataUrl(new Blob([templateForStorage], { type: 'text/html' }));
  } catch (error) {
    console.error('Error al codificar el modelo HTML:', error);
    errorMessage.value = error.message || 'No se pudo preparar el modelo HTML para guardarlo.';
    return;
  } finally {
    isSavingTemplate.value = false;
  }

  const templateToSave = {
    nota: HTML_TEMPLATE_NOTE,
    archivo,
    url: savedTemplate.value?.url || '',
    html: generatedTemplate.value,
    isTemplate: true,
    isImage: false,
    loadError: ''
  };
  const result = await persistReferences(references.value, templateToSave);
  if (!result) return;
  if (!result.savedTemplate?.url) {
    errorMessage.value = 'El HTML se envió, pero la API no devolvió su URL. Verifica la respuesta del servicio.';
    return;
  }
  saveMessage.value = 'Modelo HTML guardado junto con las referencias de la entidad.';
}

async function generateInvoiceExample() {
  if (isBusy.value) return;
  errorMessage.value = '';
  saveMessage.value = '';
  const templateToEdit = generatedTemplate.value || savedTemplate.value?.html || '';
  let referencesToSend = references.value;
  if (!Array.isArray(referencesToSend)) {
    errorMessage.value = 'No se pudo preparar la lista de imágenes. Cierra y vuelve a abrir esta vista.';
    return;
  }
  const imagesToSend = referencesToSend.filter((reference) => reference.isImage && reference.archivo);
  if (!imagesToSend.length && !templateToEdit) {
    errorMessage.value = 'Agrega al menos una imagen o guarda un modelo HTML para generar la factura.';
    return;
  }

  if (referencesHaveChanges.value || imagesToSend.some((reference) => !reference.url)) {
    const savedReferences = await persistReferences(referencesToSend);
    if (!savedReferences) return;
    referencesToSend = savedReferences.references;
  }

  const savedImages = referencesToSend.filter((reference) => reference.isImage && reference.archivo);
  if (savedImages.some((reference) => !reference.url)) {
    errorMessage.value = 'La API no devolvió las URLs de todas las imágenes guardadas. Verifica la respuesta antes de generar la vista previa.';
    return;
  }

  activeGenerationController?.abort();
  const controller = new AbortController();
  activeGenerationController = controller;
  const requestId = ++generationRequestId;
  const timeoutId = setTimeout(() => controller.abort(), 120000);
  isGenerating.value = true;
  try {
    const content = [{
      type: 'text',
      text: `Crea una plantilla reutilizable de factura basándote principalmente en el diseño y los componentes visibles en las imágenes de referencia. Conserva su composición, identidad visual, logos, firmas y proporciones; modifica el diseño lo mínimo necesario para que se puedan insertar los datos del comprador (cliente), del vendedor (entidad), de la persona que genera la factura y todas las líneas de entrada. Usa los datos de la entidad como vendedor y los datos guardados en Configuración > Datos para facturas como comprador. No incluyas datos reales ni inventes valores. Notas y aclaraciones adicionales del usuario: ${templatePrompt.value.trim() || 'Ninguna'}`
    }];
    if (templateToEdit) {
      content.push({
        type: 'text',
        text: `Continúa editando este modelo HTML guardado, conservando su estructura útil y ajustándolo según las imágenes y notas actuales:\n${templateToEdit}`
      });
    }
    referencesToSend.forEach((reference, index) => {
      content.push({
        type: 'text',
        text: `Referencia ${index + 1}. Nota: ${reference.nota.trim() || 'Sin nota'}. URL guardada: ${reference.url || 'No disponible'}.${reference.isImage ? '' : ' El archivo no es una imagen y no se adjunta visualmente.'}`
      });
      if (reference.isImage) {
        content.push({
          type: 'image_url',
          image_url: { url: reference.archivo }
        });
      }
    });

    content[0].text += '\n\nEl comprador debe usar {{cliente.nombre}}, {{cliente.nie}}, {{cliente.cuenta_bancaria}}, {{cliente.direccion}} y {{cliente.telefono}}, correspondientes a datos_facturacion en config.json. El vendedor debe usar los placeholders de entidad {{entidad.id_entidad}}, {{entidad.nombre}}, {{entidad.direccion}}, {{entidad.telefono}}, {{entidad.email}}, {{entidad.organismo}}, {{entidad.consecutivo}}, {{entidad.tipo_entidad}}, {{entidad.codigo_reo}}, {{entidad.codigo_nit}} y {{entidad.cuenta_bancaria}}. No intercambies comprador y vendedor. Incluye también los placeholders de generador y factura definidos por el sistema. Para repetir las entradas, coloca {{#each factura.entradas}} antes de abrir la etiqueta <tr> y {{/each}} después de cerrar esa fila </tr>, para que cada entrada produzca una fila completa. Dentro de la fila se pueden usar {{producto}}, {{codigo}}, {{unidad}}, {{cantidad}}, {{costo_unitario}}, {{costo_usd_unitario}}, {{subtotal}}, {{subtotal_usd}}, {{nota}} y {{fecha}}. Conserva en el HTML las URLs proporcionadas para logos, firmas e imágenes auxiliares; no inventes ni reemplaces esas URLs.';

    const token = localStorage.getItem('token');
    const response = await fetch(`${config.public.backendHost}/config/generate-invoice-template`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: token } : {}),
        Accept: 'application/json'
      },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [{ role: 'user', content }]
      })
    });
    if (response.status === 404) {
      throw new Error('El endpoint de generación de facturas no está disponible en el backend.');
    }
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error(`El servidor de generación no devolvió una respuesta JSON válida (${response.status}).`);
    }
    if (requestId !== generationRequestId) return;
    if (!response.ok) {
      const detail = result.data?.upstreamMessage || result.error || result.statusMessage || result.message || 'No se pudo generar la factura.';
      const upstreamStatus = result.data?.upstreamStatus;
      if (upstreamStatus === 429) {
        const retryAfter = result.data?.retryAfter;
        const retrySeconds = Number(retryAfter);
        const retryMessage = retryAfter && Number.isFinite(retrySeconds)
          ? `Intenta de nuevo en ${retrySeconds} segundos.`
          : 'Espera unos minutos y verifica la cuota del token de IA.';
        throw new Error(`El servicio de IA alcanzó su límite de solicitudes. ${retryMessage}`);
      }
      throw new Error(upstreamStatus ? `Error del servicio de IA (${upstreamStatus}): ${detail}` : detail);
    }

    const answer = result.choices?.[0]?.message?.content;
    const html = Array.isArray(answer) ? answer.map((part) => part.text || '').join('\n') : answer;
    if (typeof html !== 'string' || !html.trim()) throw new Error('La IA no devolvió HTML.');
    generatedTemplate.value = html.trim().replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/, '');
  } catch (error) {
    if (requestId !== generationRequestId) return;
    console.error('Error al generar la factura de ejemplo:', error);
    errorMessage.value = error.name === 'AbortError'
      ? 'La solicitud a la IA tardó demasiado. Las imágenes ya están guardadas; puedes seguir agregando referencias o volver a generar la vista previa.'
      : (error.message || 'No se pudo generar la factura de ejemplo.');
  } finally {
    clearTimeout(timeoutId);
    if (requestId === generationRequestId) {
      isGenerating.value = false;
      activeGenerationController = null;
    }
  }
}

function compileInvoicePreview(template, data, invoiceReferences) {
  const renderPlaceholders = (source, context) => source.replace(/{{\s*([\w.]+)\s*}}/g, (_match, path) => {
    const value = path.split('.').reduce((current, key) => current?.[key], context);
    return value == null ? '' : escapeHtml(value);
  });
  const htmlWithEntries = template.replace(
    /{{#each\s+factura\.entradas\s*}}([\s\S]*?){{\/each}}/gi,
    (_match, rowTemplate) => (data.factura.entradas || [])
      .map((entry) => renderPlaceholders(rowTemplate, entry))
      .join('')
  );
  const html = htmlWithEntries.replace(/{{\s*([\w.]+)\s*}}/g, (_match, path) => {
    const value = path.split('.').reduce((current, key) => current?.[key], data);
    return value == null ? '' : escapeHtml(value);
  });
  const imageOrigins = [...new Set(invoiceReferences
    .filter((reference) => reference.isImage && reference.url)
    .map((reference) => new URL(reference.url).origin))];
  const imageSources = ['data:', 'blob:', ...imageOrigins].join(' ');
  const contentSecurityPolicy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${imageSources}; style-src 'unsafe-inline'; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`;

  if (/<head(?:\s[^>]*)?>/i.test(html)) {
    return html.replace(/<head(?:\s[^>]*)?>/i, (head) => `${head}${contentSecurityPolicy}`);
  }
  if (/<html(?:\s[^>]*)?>/i.test(html)) {
    return html.replace(/<html(?:\s[^>]*)?>/i, (root) => `${root}<head>${contentSecurityPolicy}</head>`);
  }
  return `<!doctype html><html><head><meta charset="utf-8">${contentSecurityPolicy}</head><body>${html}</body></html>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function downloadTemplate() {
  const blob = new Blob([generatedTemplate.value], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const fileName = (props.entidad.nombre || 'entidad').trim().replace(/[^a-z0-9_-]+/gi, '-');
  anchor.href = url;
  anchor.download = `factura-ejemplo-${fileName}.html`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>
