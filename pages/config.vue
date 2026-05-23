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
            <span class="text-gray-600">1 Euro (EUR)</span>
            <span class="font-semibold">
              <span v-if="currentEurRate">{{ currentEurRate.toFixed(2) }}</span>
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
              <span v-if="currentUsdRate">{{ currentUsdRate.toFixed(2) }}</span>
              <span v-else class="text-gray-400">--.--</span>
              <span class="text-gray-500 text-sm ml-1">CUP</span>
            </span>
          </div>
          <div class="text-xs text-gray-500 mt-1">
            <span v-if="loadingRate" class="text-blue-500">Actualizando...</span>
            <span v-else-if="currentUsdRate">Valor obtenido del mercado informal</span>
            <span v-else class="text-amber-600">No disponible</span>
          </div>
        </div>
      </div>

      <button @click="fetchExchangeRate" :disabled="loadingRate"
        class="mt-4 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400">
        {{ loadingRate ? 'Actualizando...' : 'Actualizar tasa' }}
      </button>
    </div>

    <!-- Campo de moneda del softwarel -->
    <label class="block mb-2 font-medium">Cambio Moneda del Software (USD ↔ CUP)</label>
    <p class="text-sm text-gray-500 mb-3">
      Este valor se usará en la aplicación para calcular automaticamente precios y costos por todos los usuarios del
      sistema.
    </p>
    <input type="number" v-model="cambio" placeholder="Ej: 485.00" step="0.01" min="0"
      class="border border-gray-300 p-3 w-full mb-4 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />

    <div class="flex items-center justify-between">
      <div class="text-sm text-gray-500">
        <span v-if="currentUsdRate && cambio">
          Diferencia:
          <span :class="Math.abs(Number(cambio) - currentUsdRate) > 5 ? 'text-amber-600' : 'text-green-600'">
            {{ (Number(cambio) - currentUsdRate).toFixed(2) }} CUP
          </span>
        </span>
      </div>
      <button @click="save" :disabled="saving || !cambio"
        class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
        {{ saving ? 'Guardando...' : 'Guardar cambios' }}
      </button>
    </div>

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

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')

  return {
    ...(token ? { Authorization: token } : {}),
    Accept: 'application/json'
  }
}

const cambio = ref('')
const saving = ref(false)
const currentUsdRate = ref(null)
const currentEurRate = ref(null)
const loadingRate = ref(false)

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

onMounted(async () => {
  fetchExchangeRate()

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
})

const fetchExchangeRate = async () => {
  loadingRate.value = true
  try {
    const response = await fetch(`${config.public.backendHost}/exchange-rate`, {
      headers: getAuthHeaders()
    })
    if (!response.ok) {
      console.warn('No se pudo obtener la tasa desde ' + `${config.public.backendHost}/exchange-rate`)
      return
    }
    const data = await response.json()
    if (data.rate != null) currentUsdRate.value = Number(data.rate)
    if (data.eur != null) currentEurRate.value = Number(data.eur)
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
          // Costo en CUP (ya existente)
          updateBody.costo = Math.round(producto.costo_usd * Number(cambio.value))
          updateBody.precio = Math.round(producto.precio_usd * Number(cambio.value))

        } else if (selectedCurrency === 'USD') {
          // Costo en USD (ya existente)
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

const save = async () => {
  saving.value = true
  try {
    const payload = { cambio_moneda: Number(cambio.value) }
    await fetch(`${config.public.backendHost}/config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(payload)
    })
    try {
      const raw = localStorage.getItem('config')
      const parsed = raw ? JSON.parse(raw) : {}
      parsed.cambio_moneda = payload.cambio_moneda
      console.log(parsed);

      localStorage.setItem('config', JSON.stringify(parsed))
    } catch (e) {
      console.warn('No se pudo actualizar localStorage', e)
    }
    openPriceChoiceModal()
  } catch (e) {
    console.error(e)
    alert('Error al guardar cambios')
  } finally {
    saving.value = false
  }
}
</script>
