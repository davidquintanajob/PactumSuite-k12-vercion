<template>
  <div class="p-4 max-w-md mx-auto">
    <Navbar />
    <h1 class="text-xl font-semibold mb-4">Configuración</h1>

    <!-- Sección de información de tasa actual -->
    <div class="mb-6 p-4 bg-gray-50 rounded-lg border">
      <h2 class="font-medium mb-3 text-gray-700">Tasa actual del mercado</h2>

      <!-- EUR -->
      <div class="flex items-center mb-2">
        <div class="w-8 h-6 bg-gray-200 rounded flex items-center justify-center mr-3">
          <span class="text-sm">EU</span>
        </div>
        <div class="flex-1">
          <div class="flex justify-between items-center">
            <span class="text-gray-600">1 Euro (ECU)</span>
            <span class="font-semibold">
              <span v-if="currentEurRate">{{ currentEurRate.toFixed(2) }}</span>
              <span v-else class="text-gray-400">--.--</span>
              <span class="text-gray-500 text-sm ml-1">CUP</span>
            </span>
          </div>
        </div>
      </div>

      <!-- MLC -->
      <div class="flex items-center mt-3 pt-3 border-t">
        <div class="w-8 h-6 bg-gray-200 rounded flex items-center justify-center mr-3">
          <span class="text-sm">MLC</span>
        </div>
        <div class="flex-1">
          <div class="flex justify-between items-center">
            <span class="text-gray-600">1 Moneda Libremente Convertible (MLC)</span>
            <span class="font-semibold">
              <span v-if="currentMlcRate != null">{{ currentMlcRate.toFixed(2) }}</span>
              <span v-else class="text-gray-400">--.--</span>
              <span class="text-gray-500 text-sm ml-1">CUP</span>
            </span>
          </div>
        </div>
      </div>

      <!-- USD -->
      <div class="flex items-center mt-3 pt-3 border-t">
        <div class="w-8 h-6 bg-gray-200 rounded flex items-center justify-center mr-3">
          <span class="text-sm">US</span>
        </div>
        <div class="flex-1">
          <div class="flex justify-between items-center">
            <span class="text-gray-600">1 Dólar estadounidense (USD)</span>
            <span class="font-semibold">
              <span v-if="currentUsdRate != null">{{ currentUsdRate.toFixed(2) }}</span>
              <span v-else class="text-gray-400">--.--</span>
              <span class="text-gray-500 text-sm ml-1">CUP</span>
            </span>
          </div>
          <div class="text-xs text-gray-500 mt-1">
            <span v-if="loadingRate" class="text-blue-500">Actualizando...</span>
            <span v-else-if="currentUsdRate != null">Valor obtenido de ElToque</span>
            <span v-else class="text-amber-600">No disponible</span>
          </div>
        </div>
      </div>

      <button @click="fetchExchangeRate" :disabled="loadingRate"
        class="mt-4 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400">
        {{ loadingRate ? 'Actualizando...' : 'Actualizar tasa' }}
      </button>
    </div>

    <!-- Campo de moneda del software + botón guardar cambio -->
    <label class="block mb-2 font-medium">Cambio Moneda del Software (USD ↔ CUP)</label>
    <p class="text-sm text-gray-500 mb-3">
      Este valor se usará en la aplicación para calcular automáticamente precios y costos por todos los usuarios del
      sistema.
    </p>
    <div class="flex items-start gap-2">
      <input type="number" v-model="cambio" placeholder="Ej: 485.00" step="0.01" min="0"
        class="border border-gray-300 p-3 w-full rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
      <button @click="saveCambioMoneda" :disabled="savingCambio || !cambio"
        class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap">
        {{ savingCambio ? 'Guardando...' : 'Guardar cambio' }}
      </button>
    </div>

    <!-- Indicador de diferencia (junto al botón de cambio) -->
    <div class="mt-3 text-sm text-gray-500">
      <span v-if="currentUsdRate && cambio">
        Diferencia:
        <span :class="Math.abs(Number(cambio) - currentUsdRate) > 5 ? 'text-amber-600' : 'text-green-600'">
          {{ (Number(cambio) - currentUsdRate).toFixed(2) }} CUP
        </span>
      </span>
    </div>

    <!-- Valor de división utilizado por el subsoftware -->
    <div class="mt-8 border-t border-gray-200 pt-6">
      <h2 class="text-lg font-semibold text-gray-800 mb-2">Valor de división</h2>
      <p class="text-sm text-gray-500 mb-3">
        Define el número entero positivo que se utilizará para dividir en el subsoftware.
      </p>
      <form class="flex items-start gap-2" @submit.prevent="saveValorDivision">
        <div class="flex-1">
          <label for="valor-division" class="sr-only">Valor de división</label>
          <input
            id="valor-division"
            v-model="valorDivision"
            type="number"
            min="1"
            step="1"
            required
            inputmode="numeric"
            placeholder="Ej: 1"
            class="w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          :disabled="savingValorDivision || savingConfigJson"
          class="rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {{ savingValorDivision ? 'Guardando...' : 'Guardar valor' }}
        </button>
      </form>
      <p v-if="valorDivisionError" class="mt-2 text-sm text-red-600">{{ valorDivisionError }}</p>
      <p v-if="valorDivisionMessage" class="mt-2 text-sm text-green-700">{{ valorDivisionMessage }}</p>
    </div>

    <!-- Productos destacados -->
    <div class="mt-8 pt-6 border-t border-gray-200">
      <h2 class="text-lg font-semibold text-gray-800 mb-4">Productos destacados (hasta 15)</h2>
      <p class="text-sm text-gray-500 mb-4">
        Selecciona hasta 15 productos que se mostrarán en la sección de inicio o en otros lugares.
      </p>

      <div v-for="(prod, index) in productosSeleccionados" :key="index" class="flex items-center gap-2 mb-3">
        <div class="flex-1">
          <SelectSearchAPI
            v-model="prod.id_producto"
            :endpoint="'/producto/filterProductos/1/10'"
            method="POST"
            search-key="nombre"
            label-key="nombre"
            value-key="id_producto"
            :initial-label="prod.nombre || ''"
            placeholder="Buscar producto..."
            @producto-seleccionado="(p) => onProductoSeleccionado(p, index)"
          />
        </div>
        <button
          v-if="prod.id_producto"
          type="button"
          @click="limpiarProducto(index)"
          class="p-2 text-red-600 hover:text-red-800 rounded-full hover:bg-red-50"
          title="Quitar producto"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Botón para agregar un nuevo producto (si hay menos de 15) -->
      <button
        v-if="productosSeleccionados.length < MAX_FEATURED_PRODUCTS"
        @click="agregarProducto"
        class="text-sm text-blue-600 hover:text-blue-800 font-medium"
      >
        + Agregar producto
      </button>
      <p v-else class="text-sm text-gray-400">Límite de 15 productos alcanzado.</p>

      <!-- Botón guardar productos destacados -->
      <div class="mt-4">
        <button @click="saveProductosDestacados" :disabled="savingProductos || savingConfigJson"
          class="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
          {{ savingProductos ? 'Guardando...' : 'Guardar productos destacados' }}
        </button>
      </div>
    </div>

    <!-- Datos de facturación -->
    <form class="mt-8 border-t border-gray-200 pt-6" @submit.prevent="saveDatosFacturacion">
      <h2 class="mb-2 text-lg font-semibold text-gray-800">Datos para facturas</h2>
      <p class="mb-4 text-sm text-gray-500">
        Completa todos los campos. Estos datos se guardarán en la configuración y estarán disponibles para las facturas.
      </p>

      <label for="facturacion-nombre" class="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
      <input
        id="facturacion-nombre"
        v-model.trim="datosFacturacion.nombre"
        type="text"
        autocomplete="name"
        required
        class="mb-3 w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
      />

      <label for="facturacion-nie" class="mb-1 block text-sm font-medium text-gray-700">NIE</label>
      <input
        id="facturacion-nie"
        v-model.trim="datosFacturacion.nie"
        type="text"
        required
        class="mb-3 w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
      />

      <label for="facturacion-cuenta" class="mb-1 block text-sm font-medium text-gray-700">Cuenta bancaria</label>
      <input
        id="facturacion-cuenta"
        v-model.trim="datosFacturacion.cuenta_bancaria"
        type="text"
        required
        class="mb-3 w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
      />

      <label for="facturacion-direccion" class="mb-1 block text-sm font-medium text-gray-700">Dirección</label>
      <input
        id="facturacion-direccion"
        v-model.trim="datosFacturacion.direccion"
        type="text"
        autocomplete="street-address"
        required
        class="mb-3 w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
      />

      <label for="facturacion-telefono" class="mb-1 block text-sm font-medium text-gray-700">Número de teléfono</label>
      <input
        id="facturacion-telefono"
        v-model.trim="datosFacturacion.telefono"
        type="tel"
        autocomplete="tel"
        required
        class="w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
      />

      <p v-if="datosFacturacionMessage" class="mt-3 text-sm text-green-700">{{ datosFacturacionMessage }}</p>
      <p v-if="datosFacturacionError" class="mt-3 text-sm text-red-600">{{ datosFacturacionError }}</p>
      <button
        type="submit"
        :disabled="savingDatosFacturacion || savingConfigJson"
        class="mt-4 rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {{ savingDatosFacturacion ? 'Guardando...' : 'Guardar datos de facturación' }}
      </button>
    </form>

    <!-- Firma de usuario -->
    <div class="mt-8 pt-6 border-t border-gray-200">
      <h2 class="text-lg font-semibold text-gray-800 mb-2">Firma de usuario</h2>
      <p class="text-sm text-gray-500 mb-4">
        Las firmas se guardan en PNG Base64. Las imágenes mayores de 1280 px se redimensionan antes de enviarse.
      </p>
      <label for="firma-usuario" class="block mb-2 text-sm font-medium text-gray-700">Usuario</label>
      <select
        id="firma-usuario"
        v-model="signatureUserId"
        @change="handleUnsignedUserChange"
        class="border border-gray-300 p-3 w-full rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :disabled="loadingUsers || loadingSignatures || savingSignature"
      >
        <option value="" disabled>{{ loadingUsers ? 'Cargando usuarios...' : 'Selecciona un usuario' }}</option>
        <option v-for="usuario in usuariosSinFirma" :key="usuario.id_usuario" :value="usuario.id_usuario">
          {{ nombreUsuario(usuario.id_usuario) }}
        </option>
      </select>

      <div class="mt-6">
        <h3 class="mb-3 text-sm font-medium text-gray-700">Firmas registradas</h3>
        <p v-if="loadingSignatures" class="text-sm text-gray-500">Cargando firmas...</p>
        <p v-else-if="firmas.length === 0" class="text-sm text-gray-500">No hay firmas registradas.</p>
        <div v-else class="space-y-3">
          <div
            v-for="firma in firmas"
            :key="firma.id_usuario"
            class="flex items-center justify-between gap-3 rounded border border-gray-200 p-3"
          >
            <div class="flex min-w-0 items-center gap-3">
              <img
                :src="firmaImageUrl(firma.url)"
                :alt="'Firma de ' + nombreUsuario(firma.id_usuario)"
                class="h-14 w-24 rounded border border-gray-200 bg-white object-contain"
              />
              <span class="truncate text-sm text-gray-700">{{ nombreUsuario(firma.id_usuario) }}</span>
            </div>
            <button
              type="button"
              @click="editSignature(firma)"
              :disabled="savingSignature"
              class="shrink-0 rounded px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:text-gray-400"
            >
              Reemplazar
            </button>
          </div>
        </div>
      </div>

      <p v-if="editingSignatureUserId" class="mt-4 text-sm text-blue-700">
        Reemplazando la firma de {{ nombreUsuario(editingSignatureUserId) }}.
      </p>
      <label for="firma-imagen" class="block mt-4 mb-2 text-sm font-medium text-gray-700">Imagen de la firma</label>
      <input
        id="firma-imagen"
        type="file"
        accept="image/*"
        class="block w-full text-sm text-gray-600 file:mr-4 file:rounded file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-blue-700 hover:file:bg-blue-100"
        :disabled="processingSignature || savingSignature"
        @change="handleSignatureFile"
      />
      <div v-if="signaturePreview" class="mt-4 rounded border border-gray-200 bg-gray-50 p-3">
        <p class="mb-2 text-sm text-gray-600">{{ signatureFileName }}</p>
        <img :src="signaturePreview" alt="Vista previa de la firma" class="max-h-40 max-w-full object-contain" />
      </div>
      <p v-if="processingSignature" class="mt-3 text-sm text-blue-600">Preparando imagen...</p>
      <p v-if="signatureMessage" class="mt-3 text-sm text-green-700">{{ signatureMessage }}</p>
      <p v-if="signatureError" class="mt-3 text-sm text-red-600">{{ signatureError }}</p>
      <button
        type="button"
        @click="saveSignature"
        :disabled="savingSignature || processingSignature || !(editingSignatureUserId || signatureUserId) || !signatureImageData"
        class="mt-4 rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {{ savingSignature ? 'Guardando firma...' : 'Guardar firma' }}
      </button>
    </div>

    <!-- Modales existentes (sin cambios) -->
    <Modal :show="showPriceChoiceModal" size="md">
      <template #content>
        <div class="space-y-4">
          <h2 class="text-lg font-semibold text-gray-900">¿Deseas cambiar el costo de los productos?</h2>
          <p class="text-sm text-gray-600">
            ¿Deseas actualizar el costo de todos los productos?
          </p>
          <p class="text-sm text-gray-600">
            Elige <strong>USD</strong> para actualizar el costo&precio USD de todos los productos
            a partir del actual costo&precio CUP de cada producto, usando el nuevo cambio de moneda:
            <br><strong>(costo%precio-usd = costo%precio-cup / cambio-moneda)</strong>
          </p>
          <p class="text-sm text-gray-600">
            O elige <strong>CUP</strong> para actualizar el costo&precio CUP de todos los productos
            a partir del actual costo&precio USD de cada producto, usando el nuevo cambio de moneda:
            <br><strong>(costo&precio-cup = costo&precio-usd * cambio-moneda)</strong>
          </p>
        </div>
      </template>
      <template #footer>
        <button type="button"
          class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          @click="handlePriceOption('NO_GRACIAS')">
          No Gracias
        </button>
        <button type="button" class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          @click="handlePriceOption('USD')">
          USD
        </button>
        <button type="button" class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          @click="handlePriceOption('CUP')">
          CUP
        </button>
      </template>
    </Modal>

    <Modal :show="showPriceConfirmModal" size="md">
      <template #content>
        <div class="space-y-4">
          <h2 class="text-lg font-semibold text-gray-900">Confirmación de actualización</h2>
          <p class="text-sm text-gray-600">
            ¿Estás seguro que deseas actualizar el costo&precio en <strong>{{ priceUpdateOption }}</strong> con respecto al
            nuevo cambio definido <strong>{{ cambio }}</strong> y el costo&precio ya establecido en <strong>{{
              getOtherCurrency() }}</strong>?
          </p>
          <p class="text-sm text-gray-500">
            Debes esperar <strong>{{ confirmCountdown }}</strong> segundos antes de poder confirmar.
          </p>
        </div>
      </template>
      <template #footer>
        <button type="button"
          class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          @click="closePriceModals">
          No
        </button>
        <button v-if="showConfirmYesButton" type="button"
          class="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          @click="confirmPriceUpdate">
          Sí
        </button>
      </template>
    </Modal>

    <Modal :show="showProgressModal" size="md">
      <template #content>
        <div class="space-y-4">
          <h2 class="text-lg font-semibold text-gray-900">Actualizando precios de productos</h2>
          <p class="text-sm text-gray-600">
            Por favor espera mientras se actualizan los precios de todos los productos.
          </p>
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-700">Progreso: {{ progressCurrent }} / {{ progressTotal
                }}</span>
              <span class="text-sm text-gray-500">{{ progressTotal > 0 ? Math.round((progressCurrent / progressTotal) *
                100) : 0 }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
              <div class="bg-blue-600 h-3 rounded-full transition-all duration-300"
                :style="{ width: progressTotal > 0 ? ((progressCurrent / progressTotal) * 100) + '%' : '0%' }"></div>
            </div>
          </div>
          <div v-if="updateErrors.length > 0" class="mt-4 space-y-2 max-h-40 overflow-y-auto">
            <p class="text-sm font-medium text-red-600">Errores encontrados:</p>
            <div v-for="(error, index) in updateErrors" :key="index" class="text-xs text-red-600 bg-red-50 p-2 rounded">
              {{ error }}
            </div>
          </div>
          <div v-if="progressCurrent === progressTotal && progressTotal > 0" class="text-sm text-green-600">
            ✓ Actualización completada
          </div>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
const config = useRuntimeConfig()
import Navbar from '@/components/Navbar.vue'
import Modal from '@/components/Modal.vue'
import SelectSearchAPI from '@/components/SelectSearchAPI.vue'

// -------------------- Funciones de autenticación --------------------
const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    ...(token ? { Authorization: token } : {}),
    Accept: 'application/json'
  }
}

// -------------------- Estado de cambio de moneda y tasa --------------------
const cambio = ref('')
const savingCambio = ref(false)
const currentUsdRate = ref(null)
const currentEurRate = ref(null)
const currentMlcRate = ref(null)
const loadingRate = ref(false)

// -------------------- Estado de productos seleccionados --------------------
const productosSeleccionados = ref([])
const savingProductos = ref(false)
const savingConfigJson = ref(false)
const valorDivision = ref('1')
const savingValorDivision = ref(false)
const valorDivisionMessage = ref('')
const valorDivisionError = ref('')
const MAX_FEATURED_PRODUCTS = 15
const datosFacturacion = ref({
  nombre: '',
  nie: '',
  cuenta_bancaria: '',
  direccion: '',
  telefono: ''
})
const savingDatosFacturacion = ref(false)
const datosFacturacionMessage = ref('')
const datosFacturacionError = ref('')

// -------------------- Estado de firmas de usuario --------------------
const usuarios = ref([])
const firmas = ref([])
const loadingUsers = ref(false)
const loadingSignatures = ref(false)
const signatureUserId = ref('')
const editingSignatureUserId = ref('')
const signaturePreview = ref('')
const signatureImageData = ref('')
const signatureFileName = ref('')
const processingSignature = ref(false)
const savingSignature = ref(false)
const signatureMessage = ref('')
const signatureError = ref('')

const usuariosSinFirma = computed(() => {
  const usuariosConFirma = new Set(firmas.value.map(firma => String(firma.id_usuario)))
  return usuarios.value.filter(usuario => !usuariosConFirma.has(String(usuario.id_usuario)))
})

const nombreUsuario = (idUsuario) => {
  const usuario = usuarios.value.find(item => String(item.id_usuario) === String(idUsuario))
  return usuario
    ? (usuario.nombre || usuario.nombre_usuario || ('Usuario ' + idUsuario))
    : ('Usuario ' + idUsuario)
}

const firmaImageUrl = (url) => {
  if (!url || url.startsWith('data:') || /^https?:\/\//i.test(url)) return url
  const backendHost = config.public.backendHost || ''
  return `${backendHost.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`
}

const cargarUsuarios = async () => {
  loadingUsers.value = true
  try {
    const response = await fetch(`${config.public.backendHost}/usuario`, {
      headers: getAuthHeaders()
    })
    if (!response.ok) {
      throw new Error('No se pudo cargar la lista de usuarios')
    }
    const data = await response.json()
    usuarios.value = Array.isArray(data) ? data : (Array.isArray(data.data) ? data.data : [])
  } catch (error) {
    console.error('Error al cargar usuarios para configurar firmas:', error)
    signatureError.value = error.message || 'No se pudo cargar la lista de usuarios'
  } finally {
    loadingUsers.value = false
  }
}

const cargarFirmas = async () => {
  loadingSignatures.value = true
  try {
    const response = await fetch(`${config.public.backendHost}/config/firmas`, {
      headers: getAuthHeaders()
    })
    if (!response.ok) {
      throw new Error('No se pudieron cargar las firmas registradas')
    }
    const data = await response.json()
    firmas.value = Array.isArray(data.firmas) ? data.firmas : []
  } catch (error) {
    console.error('Error al cargar las firmas registradas:', error)
    signatureError.value = error.message || 'No se pudieron cargar las firmas registradas'
  } finally {
    loadingSignatures.value = false
  }
}

const clearSignatureSelection = () => {
  signaturePreview.value = ''
  signatureImageData.value = ''
  signatureFileName.value = ''
  signatureMessage.value = ''
  signatureError.value = ''
}

const handleUnsignedUserChange = () => {
  editingSignatureUserId.value = ''
  clearSignatureSelection()
}

const editSignature = (firma) => {
  signatureUserId.value = ''
  editingSignatureUserId.value = String(firma.id_usuario)
  signaturePreview.value = firmaImageUrl(firma.url)
  signatureImageData.value = ''
  signatureFileName.value = 'Firma actual'
  signatureMessage.value = ''
  signatureError.value = ''
}

const handleSignatureFile = async (event) => {
  const file = event.target.files && event.target.files[0]
  signatureMessage.value = ''
  signatureError.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    signatureError.value = 'Selecciona un archivo de imagen válido.'
    event.target.value = ''
    return
  }

  processingSignature.value = true
  try {
    const imageUrl = URL.createObjectURL(file)
    try {
      const image = new Image()
      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = () => reject(new Error('No se pudo abrir la imagen seleccionada'))
        image.src = imageUrl
      })

      const maxDimension = 1280
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('No se pudo procesar la imagen')
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const imageData = canvas.toDataURL('image/png')
      signatureImageData.value = imageData
      signaturePreview.value = imageData
      signatureFileName.value = file.name
    } finally {
      URL.revokeObjectURL(imageUrl)
    }
  } catch (error) {
    console.error('Error al preparar la imagen de firma:', error)
    signatureError.value = error.message || 'No se pudo preparar la imagen seleccionada'
    event.target.value = ''
  } finally {
    processingSignature.value = false
  }
}

const saveSignature = async () => {
  const targetUserId = editingSignatureUserId.value || signatureUserId.value
  if (!targetUserId || !signatureImageData.value) return
  savingSignature.value = true
  signatureMessage.value = ''
  signatureError.value = ''
  try {
    const response = await fetch(`${config.public.backendHost}/config/firmas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        id_usuario: Number(targetUserId),
        imagen: signatureImageData.value
      })
    })
    if (!response.ok) {
      throw new Error('No se pudo guardar la firma')
    }
    const existingSignature = firmas.value.find(
      firma => String(firma.id_usuario) === String(targetUserId)
    )
    if (existingSignature) {
      existingSignature.url = signatureImageData.value
    } else {
      firmas.value.push({
        id_usuario: Number(targetUserId),
        url: signatureImageData.value
      })
    }
    signatureUserId.value = ''
    editingSignatureUserId.value = String(targetUserId)
    signaturePreview.value = signatureImageData.value
    signatureImageData.value = ''
    signatureFileName.value = 'Firma guardada'
    signatureMessage.value = 'Firma guardada correctamente.'
  } catch (error) {
    console.error('Error al guardar la firma:', error)
    signatureError.value = error.message || 'No se pudo guardar la firma'
  } finally {
    savingSignature.value = false
  }
}

// Función para agregar un nuevo slot de producto (hasta 15)
const agregarProducto = () => {
  if (productosSeleccionados.value.length < MAX_FEATURED_PRODUCTS) {
    productosSeleccionados.value.push({ id_producto: null, nombre: '' })
  }
}

// Limpiar un producto (quitar selección)
const limpiarProducto = (index) => {
  productosSeleccionados.value[index] = { id_producto: null, nombre: '' }
}

// Manejar selección de producto desde SelectSearchAPI
const onProductoSeleccionado = (producto, index) => {
  if (!producto) {
    productosSeleccionados.value[index] = { id_producto: null, nombre: '' }
    return
  }
  productosSeleccionados.value[index] = {
    id_producto: producto.id_producto || producto.id,
    nombre: producto.nombre || producto.label || ''
  }
}

const obtenerConfigJson = async () => {
  const response = await fetch(`${config.public.backendHost}/config/json`, {
    headers: getAuthHeaders()
  })
  if (!response.ok) {
    throw new Error('No se pudo obtener la configuración de config.json')
  }
  const data = await response.json()
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('La configuración de config.json tiene un formato inválido')
  }
  return data
}

const guardarConfigJson = async (actualizacion) => {
  if (savingConfigJson.value) {
    throw new Error('Ya se está guardando otra sección de la configuración')
  }
  savingConfigJson.value = true
  try {
    const configuracionActual = await obtenerConfigJson()
    const payload = { ...configuracionActual, ...actualizacion }
    const response = await fetch(`${config.public.backendHost}/config/json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(payload)
    })
    if (!response.ok) {
      throw new Error('No se pudo guardar la configuración de config.json')
    }
    return payload
  } finally {
    savingConfigJson.value = false
  }
}

// Cargar productos y datos de facturación desde el endpoint GET /config/json
const cargarProductosDesdeBackend = async () => {
  try {
    const response = await fetch(`${config.public.backendHost}/config/json`, {
      headers: getAuthHeaders()
    })
    if (!response.ok) {
      console.warn('No se pudo obtener config.json, se usará array vacío.')
      productosSeleccionados.value = []
      return
    }
    const data = await response.json()
    if (data.valor_division != null) {
      valorDivision.value = String(data.valor_division)
    }
    if (data.datos_facturacion && typeof data.datos_facturacion === 'object') {
      datosFacturacion.value = {
        nombre: String(data.datos_facturacion.nombre || ''),
        nie: String(data.datos_facturacion.nie || ''),
        cuenta_bancaria: String(data.datos_facturacion.cuenta_bancaria || ''),
        direccion: String(data.datos_facturacion.direccion || ''),
        telefono: String(data.datos_facturacion.telefono || '')
      }
    }
    if (data && Array.isArray(data.productos)) {
      const prods = data.productos.slice(0, MAX_FEATURED_PRODUCTS)
      while (prods.length < MAX_FEATURED_PRODUCTS) {
        prods.push({ id_producto: null, nombre: '' })
      }
      productosSeleccionados.value = prods
    } else {
      productosSeleccionados.value = Array.from({ length: MAX_FEATURED_PRODUCTS }, () => ({ id_producto: null, nombre: '' }))
    }
    localStorage.setItem('productos_destacados', JSON.stringify(productosSeleccionados.value))
  } catch (error) {
    console.error('Error al cargar productos desde config.json:', error)
    const local = localStorage.getItem('productos_destacados')
    if (local) {
      try {
        const parsed = JSON.parse(local)
        if (Array.isArray(parsed) && parsed.length) {
          productosSeleccionados.value = parsed.slice(0, MAX_FEATURED_PRODUCTS)
          while (productosSeleccionados.value.length < MAX_FEATURED_PRODUCTS) {
            productosSeleccionados.value.push({ id_producto: null, nombre: '' })
          }
          return
        }
      } catch (e) {}
    }
    productosSeleccionados.value = Array.from({ length: MAX_FEATURED_PRODUCTS }, () => ({ id_producto: null, nombre: '' }))
  }
}

// Guardar productos en el backend (PUT /config/json)
const guardarProductosEnBackend = async () => {
  const productosParaGuardar = productosSeleccionados.value
    .filter(p => p.id_producto)
    .map(p => ({ id_producto: p.id_producto, nombre: p.nombre }))

  try {
    await guardarConfigJson({ productos: productosParaGuardar })
    localStorage.setItem('productos_destacados', JSON.stringify(productosSeleccionados.value))
  } catch (error) {
    console.error('Error en guardarProductosEnBackend:', error)
    throw error
  }
}

// -------------------- Lógica de modales de precios (sin cambios) --------------------
const showPriceChoiceModal = ref(false)
const showPriceConfirmModal = ref(false)
const priceUpdateOption = ref(null)
const showConfirmYesButton = ref(false)
const confirmCountdown = ref(5)
let confirmTimer = null

const showProgressModal = ref(false)
const progressCurrent = ref(0)
const progressTotal = ref(0)
const updateErrors = ref([])

// -------------------- Funciones existentes (modificadas) --------------------
onMounted(async () => {
  fetchExchangeRate()
  cargarUsuarios()
  cargarFirmas()

  // Cargar cambio_moneda desde config.txt (endpoint /config)
  try {
    const response = await fetch(`${config.public.backendHost}/config`, {
      headers: getAuthHeaders()
    })
    if (!response.ok) {
      console.warn('No se pudo obtener la configuración desde ' + `${config.public.backendHost}/config`)
      return
    }
    const data = await response.json()
    if (data.cambio_moneda != null) {
      cambio.value = String(data.cambio_moneda)
    }
  } catch (error) {
    console.error('Error al obtener configuración:', error)
  }

  await cargarProductosDesdeBackend()
})

const fetchExchangeRate = async () => {
  loadingRate.value = true
  try {
    const response = await fetch('/api/exchange-rate')
    if (!response.ok) {
      console.warn('No se pudo obtener la tasa desde la API de ElToque')
      return
    }
    const data = await response.json()
    const tasas = data.tasas || {}
    const usdRate = tasas.USD
    const eurRate = tasas.ECU
    const mlcRate = tasas.MLC

    currentUsdRate.value = usdRate != null && Number.isFinite(Number(usdRate))
      ? Number(usdRate)
      : null
    currentEurRate.value = eurRate != null && Number.isFinite(Number(eurRate))
      ? Number(eurRate)
      : null
    currentMlcRate.value = mlcRate != null && Number.isFinite(Number(mlcRate))
      ? Number(mlcRate)
      : null
  } catch (error) {
    console.error('Error al obtener tasa:', error)
  } finally {
    loadingRate.value = false
  }
}

const inverseRate = computed(() => {
  if (currentUsdRate.value) return (1 / currentUsdRate.value).toFixed(6)
  return null
})

const openPriceChoiceModal = () => {
  showPriceChoiceModal.value = true
  priceUpdateOption.value = null
  showConfirmYesButton.value = false
  confirmCountdown.value = 5
}

const closePriceModals = () => {
  showPriceChoiceModal.value = false
  showPriceConfirmModal.value = false
  priceUpdateOption.value = null
  showConfirmYesButton.value = false
  confirmCountdown.value = 5
  if (confirmTimer) {
    clearInterval(confirmTimer)
    confirmTimer = null
  }
}

const handlePriceOption = (option) => {
  if (option === 'NO_GRACIAS') {
    closePriceModals()
    return
  }
  priceUpdateOption.value = option
  showPriceChoiceModal.value = false
  showPriceConfirmModal.value = true
  showConfirmYesButton.value = false
  confirmCountdown.value = 5

  if (confirmTimer) {
    clearInterval(confirmTimer)
  }
  confirmTimer = setInterval(() => {
    confirmCountdown.value -= 1
    if (confirmCountdown.value <= 0) {
      showConfirmYesButton.value = true
      clearInterval(confirmTimer)
      confirmTimer = null
    }
  }, 1000)
}

const getOtherCurrency = () => {
  return priceUpdateOption.value === 'USD' ? 'CUP' : 'USD'
}

const confirmPriceUpdate = async () => {
  showPriceConfirmModal.value = false
  if (confirmTimer) {
    clearInterval(confirmTimer)
    confirmTimer = null
  }
  const selectedCurrency = priceUpdateOption.value
  priceUpdateOption.value = null

  await updateProductPrices(selectedCurrency)
}

const updateProductPrices = async (selectedCurrency) => {
  showProgressModal.value = true
  progressCurrent.value = 0
  progressTotal.value = 0
  updateErrors.value = []

  try {
    const productsResponse = await fetch(`${config.public.backendHost}/Producto`, {
      headers: getAuthHeaders()
    })
    if (!productsResponse.ok) {
      throw new Error('Error al obtener los productos')
    }
    const productos = await productsResponse.json()
    progressTotal.value = productos.length

    for (let i = 0; i < productos.length; i++) {
      const producto = productos[i]
      let updateBody = {}

      try {
        if (selectedCurrency === 'CUP') {
          updateBody.costo = Math.round(producto.costo_usd * Number(cambio.value))
          updateBody.precio = Math.round(producto.precio_usd * Number(cambio.value))
        } else if (selectedCurrency === 'USD') {
          updateBody.costo_usd = Math.round((producto.costo / Number(cambio.value)) * 100000) / 100000
          updateBody.precio_usd = Math.round((producto.precio / Number(cambio.value)) * 100000) / 100000
        }

        const updateResponse = await fetch(
          `${config.public.backendHost}/Producto/updateProducto/${producto.id_producto}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...getAuthHeaders()
            },
            body: JSON.stringify(updateBody)
          }
        )

        if (!updateResponse.ok) {
          const errorData = await updateResponse.json()
          updateErrors.value.push(
            `Producto ${producto.codigo} (${producto.nombre}): ${errorData.message || 'Error desconocido'}`
          )
        }
      } catch (error) {
        updateErrors.value.push(
          `Producto ${producto.codigo} (${producto.nombre}): ${error.message}`
        )
      }

      progressCurrent.value = i + 1
    }
  } catch (error) {
    console.error('Error en el proceso de actualización:', error)
    updateErrors.value.unshift(`Error general: ${error.message}`)
  } finally {
    showProgressModal.value = false
  }
}

// -------------------- Nuevas funciones separadas --------------------
// Guardar solo el cambio de moneda (y disparar la actualización de precios)
const saveCambioMoneda = async () => {
  savingCambio.value = true
  try {
    // Guardar cambio_moneda en config.txt (POST /config)
    const payload = { cambio_moneda: Number(cambio.value) }
    await fetch(`${config.public.backendHost}/config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(payload)
    })
    // Actualizar localStorage (config)
    try {
      const raw = localStorage.getItem('config')
      const parsed = raw ? JSON.parse(raw) : {}
      parsed.cambio_moneda = payload.cambio_moneda
      localStorage.setItem('config', JSON.stringify(parsed))
    } catch (e) {
      console.warn('No se pudo actualizar localStorage', e)
    }

    // Abrir modal de elección de precios (lógica existente)
    openPriceChoiceModal()
  } catch (e) {
    console.error(e)
    alert('Error al guardar el cambio de moneda')
  } finally {
    savingCambio.value = false
  }
}

// Guardar solo los productos destacados
const saveProductosDestacados = async () => {
  savingProductos.value = true
  try {
    await guardarProductosEnBackend()
    // Podemos agregar un mensaje de éxito opcional
    // alert('Productos destacados guardados correctamente') // o usar un toast
  } catch (e) {
    console.error(e)
    alert('Error al guardar los productos destacados')
  } finally {
    savingProductos.value = false
  }
}

const saveValorDivision = async () => {
  const parsedValue = Number(valorDivision.value)
  valorDivisionError.value = ''
  valorDivisionMessage.value = ''

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    valorDivisionError.value = 'Introduce un número entero positivo igual o mayor que 1.'
    return
  }

  savingValorDivision.value = true
  try {
    await guardarConfigJson({ valor_division: parsedValue })
    valorDivision.value = String(parsedValue)
    valorDivisionMessage.value = 'Valor de división guardado correctamente.'
  } catch (error) {
    console.error('Error al guardar el valor de división:', error)
    valorDivisionError.value = error.message || 'No se pudo guardar el valor de división.'
  } finally {
    savingValorDivision.value = false
  }
}

const saveDatosFacturacion = async () => {
  const datos = {
    nombre: datosFacturacion.value.nombre.trim(),
    nie: datosFacturacion.value.nie.trim(),
    cuenta_bancaria: datosFacturacion.value.cuenta_bancaria.trim(),
    direccion: datosFacturacion.value.direccion.trim(),
    telefono: datosFacturacion.value.telefono.trim()
  }
  if (Object.values(datos).some(valor => !valor)) {
    datosFacturacionError.value = 'Completa todos los campos para guardar los datos de facturación.'
    datosFacturacionMessage.value = ''
    return
  }

  savingDatosFacturacion.value = true
  datosFacturacionError.value = ''
  datosFacturacionMessage.value = ''
  try {
    await guardarConfigJson({ datos_facturacion: datos })
    datosFacturacion.value = datos
    datosFacturacionMessage.value = 'Datos de facturación guardados correctamente.'
  } catch (error) {
    console.error('Error al guardar los datos de facturación:', error)
    datosFacturacionError.value = error.message || 'No se pudieron guardar los datos de facturación.'
  } finally {
    savingDatosFacturacion.value = false
  }
}
</script>

<style scoped>
.bg-primary { background-color: #2563eb; }
</style>