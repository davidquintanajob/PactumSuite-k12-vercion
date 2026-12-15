<template>
  <div v-if="modelValue" class="venta-factura-modal fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-3 sm:p-6">
    <button
      type="button"
      aria-label="Cerrar factura"
      class="absolute inset-0 h-full w-full cursor-default"
      @click="close"
    ></button>

    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="venta-factura-title"
      class="relative z-10 flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl"
    >
      <header class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h2 id="venta-factura-title" class="text-xl font-bold text-gray-800">Factura de venta</h2>
        <button type="button" class="rounded px-3 py-2 text-gray-600 hover:bg-gray-100" @click="close">
          Cerrar
        </button>
      </header>

      <div class="overflow-y-auto p-4 sm:p-6">
        <section class="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 class="mb-4 text-lg font-semibold text-gray-800">Datos del cliente</h3>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label for="factura-cliente-nombre" class="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
              <input
                id="factura-cliente-nombre"
                v-model.trim="cliente.nombre"
                type="text"
                autocomplete="given-name"
                required
                class="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label for="factura-cliente-apellido" class="mb-1 block text-sm font-medium text-gray-700">Apellido</label>
              <input
                id="factura-cliente-apellido"
                v-model.trim="cliente.apellido"
                type="text"
                autocomplete="family-name"
                required
                class="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label for="factura-cliente-carnet" class="mb-1 block text-sm font-medium text-gray-700">Carné de identidad</label>
              <input
                id="factura-cliente-carnet"
                v-model.trim="cliente.carnet_identidad"
                type="text"
                autocomplete="off"
                required
                class="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label for="factura-cliente-direccion" class="mb-1 block text-sm font-medium text-gray-700">Dirección</label>
              <input
                id="factura-cliente-direccion"
                v-model.trim="cliente.direccion"
                type="text"
                autocomplete="street-address"
                required
                class="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>
          <p v-if="!clientComplete" class="mt-3 text-xs text-gray-500">
            Completa los cuatro datos del cliente para habilitar la impresión.
          </p>
        </section>

        <p v-if="loadingConfig" class="mb-4 text-sm text-blue-700">Cargando datos de facturación...</p>
        <p v-if="configError" class="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {{ configError }}
        </p>
        <p v-else-if="!loadingConfig && missingSellerFields.length" class="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Completa los datos de facturación del negocio en Configuración. Faltan: {{ missingSellerFields.join(', ') }}.
        </p>
        <p v-if="issuerError" class="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {{ issuerError }}
        </p>
        <p v-if="signatureError" class="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {{ signatureError }}
        </p>

        <article ref="invoicePage" class="venta-factura-page relative isolate mx-auto min-h-[11in] w-full max-w-[8.5in] border border-gray-300 bg-white p-5 text-gray-900 shadow-sm sm:p-8">
          <img
            src="/cenitorr-blanco.png"
            alt=""
            aria-hidden="true"
            class="venta-factura-watermark pointer-events-none absolute left-1/2 top-1/2 z-0 select-none"
          />
          <div class="venta-factura-content relative z-10">
            <header class="mb-6 border-b-2 border-blue-700 pb-4">
              <div class="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_2.6in_minmax(0,1fr)]">
                <div>
                <p class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Comprobante fiscal</p>
                <h1 class="mt-1 text-3xl font-bold tracking-wide">FACTURA</h1>
                </div>
                <div class="flex justify-center">
                  <img
                    src="/cenitorr.png"
                    alt="Cenitorr S.R.L."
                    class="venta-factura-company-logo object-contain"
                  />
                </div>
                <div class="text-left sm:text-right">
                <p class="font-semibold">Factura No. {{ invoiceNumber }}</p>
                <p class="text-sm text-gray-600">Fecha: {{ invoiceDate }}</p>
                </div>
              </div>
            </header>

          <div class="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <section>
              <h2 class="mb-2 border-b border-gray-300 pb-1 font-bold text-blue-800">Emisor</h2>
              <dl class="space-y-1 text-sm">
                <div><dt class="inline font-semibold">Nombre: </dt><dd class="inline">{{ displayValue(seller.nombre) }}</dd></div>
                <div><dt class="inline font-semibold">NIE: </dt><dd class="inline">{{ displayValue(seller.nie) }}</dd></div>
                <div><dt class="inline font-semibold">Cuenta bancaria: </dt><dd class="inline">{{ displayValue(seller.cuenta_bancaria) }}</dd></div>
                <div><dt class="inline font-semibold">Dirección: </dt><dd class="inline">{{ displayValue(seller.direccion) }}</dd></div>
                <div><dt class="inline font-semibold">Teléfono: </dt><dd class="inline">{{ displayValue(seller.telefono) }}</dd></div>
              </dl>
            </section>

            <section>
              <h2 class="mb-2 border-b border-gray-300 pb-1 font-bold text-blue-800">Cliente</h2>
              <dl class="space-y-1 text-sm">
                <div><dt class="inline font-semibold">Nombre y apellidos: </dt><dd class="inline">{{ clientFullName }}</dd></div>
                <div><dt class="inline font-semibold">Carné de identidad: </dt><dd class="inline">{{ displayValue(cliente.carnet_identidad) }}</dd></div>
                <div><dt class="inline font-semibold">Dirección: </dt><dd class="inline">{{ displayValue(cliente.direccion) }}</dd></div>
              </dl>
            </section>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-sm">
              <thead>
                <tr class="bg-gray-100">
                  <th class="border border-gray-400 px-2 py-2 text-left">Descripción</th>
                  <th class="border border-gray-400 px-2 py-2 text-right">Cantidad</th>
                  <th class="border border-gray-400 px-2 py-2 text-right">Precio unitario</th>
                  <th class="border border-gray-400 px-2 py-2 text-right">Importe</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in invoiceItems" :key="index">
                  <td class="border border-gray-300 px-2 py-2">{{ item.nombre }}</td>
                  <td class="border border-gray-300 px-2 py-2 text-right">{{ formatQuantity(item.cantidad) }}</td>
                  <td class="border border-gray-300 px-2 py-2 text-right">{{ formatMoney(item.precio) }}</td>
                  <td class="border border-gray-300 px-2 py-2 text-right">{{ formatMoney(item.importe) }}</td>
                </tr>
                <tr v-if="invoiceItems.length === 0">
                  <td colspan="4" class="border border-gray-300 px-2 py-4 text-center text-gray-500">
                    No hay artículos disponibles para esta venta.
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="bg-gray-50 font-bold">
                  <td colspan="3" class="border border-gray-400 px-2 py-3 text-right">TOTAL (CUP)</td>
                  <td class="border border-gray-400 px-2 py-3 text-right">{{ formatMoney(invoiceTotal) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <section class="mt-10 grid grid-cols-2 gap-6 text-sm sm:gap-10">
            <div>
              <h2 class="mb-3 text-center font-bold uppercase">Emitido por</h2>
              <div class="space-y-1">
                <p><strong>Nombre:</strong> {{ displayValue(issuerUser.nombre) }}</p>
                <p><strong>Cargo:</strong> {{ displayValue(issuerUser.cargo) }}</p>
                <p><strong>Carné de identidad:</strong> {{ displayValue(issuerUser.carnet_identidad) }}</p>
              </div>
              <div class="mt-2 flex h-16 items-end justify-center">
                <img
                  v-if="issuerSignatureUrl"
                  :src="issuerSignatureUrl"
                  :alt="'Firma de ' + (issuerUser.nombre || 'usuario')"
                  class="issuer-signature max-h-16 max-w-full object-contain"
                  @load="signatureImageLoaded = true"
                  @error="handleSignatureImageError"
                />
              </div>
              <p class="mt-2"><strong>Fecha:</strong> {{ invoiceDate }}</p>
              <div class="mt-8 border-t border-gray-800"></div>
              <p class="mt-1 text-center font-semibold">Cuño</p>
            </div>

            <div>
              <h2 class="mb-3 text-center font-bold uppercase">Recibido por</h2>
              <div class="space-y-1">
                <p><strong>Nombre:</strong> ____________________________</p>
                <p><strong>Cargo:</strong> ____________________________</p>
                <p><strong>Carné de identidad:</strong> ________________</p>
              </div>
              <div class="mt-2 h-16"></div>
              <p class="mt-2"><strong>Fecha:</strong> __________________</p>
              <div class="mt-8 border-t border-gray-800"></div>
              <p class="mt-1 text-center font-semibold">Cuño</p>
            </div>
          </section>
          <footer class="mt-8 border-t border-gray-300 pt-3 text-center text-xs text-gray-500">
            Factura generada a partir de los artículos registrados en la venta.
          </footer>
          </div>
        </article>
      </div>

      <footer class="flex justify-end gap-3 border-t border-gray-200 px-5 py-4">
        <p v-if="printError" class="mr-auto self-center text-sm text-red-600">{{ printError }}</p>
        <button type="button" class="rounded bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200" @click="close">
          Cerrar
        </button>
        <button
          type="button"
          class="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          :disabled="!clientComplete || loadingConfig || missingSellerFields.length > 0 || loadingIssuer || !!issuerError || !!signatureError || (issuerSignatureUrl && !signatureImageLoaded)"
          @click="printInvoice"
        >
          {{ loadingIssuer ? 'Cargando datos del emisor...' : 'Imprimir factura' }}
        </button>
      </footer>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  venta: { type: [Object, Array, null], default: null }
})

const emit = defineEmits(['update:modelValue'])
const config = useRuntimeConfig()
const invoicePage = ref(null)
const printError = ref('')

const seller = ref({
  nombre: '',
  nie: '',
  cuenta_bancaria: '',
  direccion: '',
  telefono: ''
})
const cliente = ref({
  nombre: '',
  apellido: '',
  carnet_identidad: '',
  direccion: ''
})
const loadingConfig = ref(false)
const configError = ref('')
const issuerUser = ref({
  nombre: '',
  cargo: '',
  carnet_identidad: ''
})
const issuerSignatureUrl = ref('')
const signatureImageLoaded = ref(false)
const loadingIssuer = ref(false)
const issuerError = ref('')
const signatureError = ref('')

const missingSellerFields = computed(() => {
  const labels = {
    nombre: 'nombre',
    nie: 'NIE',
    cuenta_bancaria: 'cuenta bancaria',
    direccion: 'dirección',
    telefono: 'teléfono'
  }
  return Object.entries(labels)
    .filter(([key]) => !String(seller.value[key] || '').trim())
    .map(([, label]) => label)
})

const clientFullName = computed(() => {
  const fullName = `${cliente.value.nombre} ${cliente.value.apellido}`.trim()
  return displayValue(fullName)
})

const clientComplete = computed(() =>
  Object.values(cliente.value).every(value => String(value || '').trim())
)

const invoiceItems = computed(() => {
  const data = props.venta
  if (!data) return []

  let items = Array.isArray(data) ? data : []
  if (!items.length && data && typeof data === 'object') {
    for (const key of ['ventas', 'items', 'lista', 'detalles', 'productos']) {
      if (Array.isArray(data[key])) {
        items = data[key]
        break
      }
    }
    if (!items.length && (data.producto || data.servicio || data.nombre_producto || data.productoNombre)) {
      items = [data]
    }
  }

  return items.map(item => {
    const product = item.producto && typeof item.producto === 'object' ? item.producto : null
    const service = item.servicio && typeof item.servicio === 'object' ? item.servicio : null
    const name = product?.nombre
      || service?.nombre
      || item.nombre_producto
      || item.nombre
      || item.productoNombre
      || item.descripcion
      || (typeof item.producto === 'string' ? item.producto : '')
      || 'Artículo'
    const cantidad = Number(item.cantidad ?? item.qty ?? item.quantity ?? 0)
    const precio = Number(item.precio_cobrado ?? item.precio_unitario ?? item.precio ?? 0)
    return {
      nombre: name,
      cantidad: Number.isFinite(cantidad) ? cantidad : 0,
      precio: Number.isFinite(precio) ? precio : 0,
      importe: (Number.isFinite(cantidad) ? cantidad : 0) * (Number.isFinite(precio) ? precio : 0)
    }
  })
})

const invoiceTotal = computed(() => invoiceItems.value.reduce((total, item) => total + item.importe, 0))

const invoiceNumber = computed(() => {
  const data = Array.isArray(props.venta) ? {} : (props.venta || {})
  const firstItem = invoiceItems.value.length ? invoiceItems.value[0] : {}
  const rawItems = Array.isArray(data.ventas) ? data.ventas : []
  const assignedNumber = data.num_factura
  if (assignedNumber !== null && assignedNumber !== undefined && String(assignedNumber).trim() !== '') {
    return assignedNumber
  }
  return data.codigo || data.folio || data.id_lista_venta || data.id_lista || data.id
    || rawItems[0]?.id_venta || firstItem.id_venta || '—'
})

const invoiceDate = computed(() => {
  const data = Array.isArray(props.venta) ? {} : (props.venta || {})
  const detail = Array.isArray(data.ventas) ? data.ventas[0] : null
  const rawDate = detail?.fecha_hora || data.fecha_hora || data.fecha || data.createdAt || data.created_at
  if (!rawDate) return new Date().toLocaleDateString('es-ES')
  const date = new Date(rawDate)
  return Number.isNaN(date.getTime()) ? String(rawDate) : date.toLocaleDateString('es-ES')
})

function displayValue(value) {
  const text = String(value || '').trim()
  return text || '____________________________'
}

function formatMoney(value) {
  const amount = Number(value)
  return `${(Number.isFinite(amount) ? amount : 0).toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} CUP`
}

function formatQuantity(value) {
  return Number(value || 0).toLocaleString('es-ES', { maximumFractionDigits: 2 })
}

async function loadSellerData() {
  loadingConfig.value = true
  configError.value = ''
  seller.value = {
    nombre: '',
    nie: '',
    cuenta_bancaria: '',
    direccion: '',
    telefono: ''
  }
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${config.public.backendHost}/config/json`, {
      headers: {
        ...(token ? { Authorization: token } : {}),
        Accept: 'application/json'
      }
    })
    if (!response.ok) {
      throw new Error(`No se pudieron cargar los datos de facturación (${response.status})`)
    }
    const data = await response.json()
    const billingData = data?.datos_facturacion
    if (!billingData || typeof billingData !== 'object') {
      throw new Error('No hay datos de facturación configurados.')
    }
    seller.value = {
      nombre: billingData.nombre || '',
      nie: billingData.nie || billingData.NIE || '',
      cuenta_bancaria: billingData.cuenta_bancaria || '',
      direccion: billingData.direccion || '',
      telefono: billingData.telefono || ''
    }
  } catch (error) {
    console.error('Error al cargar los datos de facturación para la venta:', error)
    configError.value = error.message || 'No se pudieron cargar los datos de facturación.'
  } finally {
    loadingConfig.value = false
  }
}

function resolveBackendImageUrl(url) {
  if (!url || /^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  const backendHost = config.public.backendHost || ''
  return `${backendHost.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`
}

async function loadIssuerData() {
  loadingIssuer.value = true
  issuerError.value = ''
  signatureError.value = ''
  issuerSignatureUrl.value = ''
  signatureImageLoaded.value = false
  issuerUser.value = {
    nombre: '',
    cargo: '',
    carnet_identidad: ''
  }

  try {
    const storedUser = localStorage.getItem('usuario')
    if (!storedUser) throw new Error('No se pudo identificar al usuario de la sesión.')

    let sessionUser
    try {
      sessionUser = JSON.parse(storedUser)
    } catch (error) {
      throw new Error('Los datos del usuario de la sesión no son válidos.')
    }

    const userId = sessionUser?.id_usuario
    if (userId === undefined || userId === null || userId === '') {
      throw new Error('El usuario de la sesión no tiene un identificador válido.')
    }

    const token = localStorage.getItem('token')
    const headers = {
      ...(token ? { Authorization: token } : {}),
      Accept: 'application/json'
    }
    const userResponse = await fetch(`${config.public.backendHost}/usuario/${encodeURIComponent(userId)}`, {
      headers
    })
    if (!userResponse.ok) {
      throw new Error(`No se pudieron cargar los datos del usuario (${userResponse.status})`)
    }
    const userData = await userResponse.json()
    const userRecord = userData?.usuario
      || (Array.isArray(userData?.data) ? userData.data[0] : userData?.data)
      || userData
    issuerUser.value = {
      nombre: userRecord?.nombre || userRecord?.nombre_usuario || '',
      cargo: userRecord?.cargo || '',
      carnet_identidad: userRecord?.carnet_identidad || ''
    }

    try {
      const signatureResponse = await fetch(
        `${config.public.backendHost}/config/firmas?id_usuario=${encodeURIComponent(userId)}`,
        { headers }
      )
      if (signatureResponse.status === 404 || signatureResponse.status === 204) return
      if (!signatureResponse.ok) {
        throw new Error(`No se pudo consultar la firma del usuario (${signatureResponse.status})`)
      }
      const signatureData = await signatureResponse.json()
      const signature = Array.isArray(signatureData?.firmas)
        ? signatureData.firmas.find(item => String(item.id_usuario) === String(userId))
        : null
      if (signature?.url) {
        issuerSignatureUrl.value = resolveBackendImageUrl(signature.url)
      }
    } catch (error) {
      console.error('Error al cargar la firma del usuario:', error)
      signatureError.value = error.message || 'No se pudo cargar la firma del usuario.'
    }
  } catch (error) {
    console.error('Error al cargar los datos del emisor:', error)
    issuerError.value = error.message || 'No se pudieron cargar los datos del emisor.'
  } finally {
    loadingIssuer.value = false
  }
}

function handleSignatureImageError() {
  issuerSignatureUrl.value = ''
  signatureImageLoaded.value = false
  signatureError.value = 'No se pudo cargar la imagen de la firma del usuario.'
}

function close() {
  emit('update:modelValue', false)
}

function printInvoice() {
  printError.value = ''
  if (!invoicePage.value) {
    printError.value = 'No se encontró la vista previa de la factura para imprimir.'
    return
  }

  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    printError.value = 'El navegador bloqueó la ventana de impresión. Permite ventanas emergentes e inténtalo de nuevo.'
    return
  }

  const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
    .map(stylesheet => {
      const link = stylesheet.cloneNode()
      link.href = stylesheet.href
      return link.outerHTML
    })
    .join('')
  const inlineStyles = Array.from(document.querySelectorAll('style'))
    .map(stylesheet => stylesheet.outerHTML)
    .join('')

  const handlePrintWindowLoad = async () => {
    try {
      await Promise.all(Array.from(printWindow.document.images).map(image => image.decode()))
      printWindow.focus()
      printWindow.print()
    } catch (error) {
      console.error('Error al preparar la factura para imprimir:', error)
      printError.value = 'No se pudo preparar la factura para imprimir.'
    } finally {
      printWindow.close()
    }
  }

  printWindow.document.open()
  printWindow.addEventListener('load', handlePrintWindowLoad, { once: true })
  printWindow.document.write(`<!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Factura de venta</title>
        ${stylesheets}
        ${inlineStyles}
      </head>
      <body class="venta-factura-printing">${invoicePage.value.outerHTML}</body>
    </html>`)
  printWindow.document.close()
}

watch(() => props.modelValue, isOpen => {
  if (isOpen) {
    cliente.value = {
      nombre: '',
      apellido: '',
      carnet_identidad: '',
      direccion: ''
    }
    loadSellerData()
    loadIssuerData()
  } else {
    cliente.value = {
      nombre: '',
      apellido: '',
      carnet_identidad: '',
      direccion: ''
    }
  }
})
</script>

<style>
.venta-factura-page {
  position: relative;
  isolation: isolate;
}

.venta-factura-content {
  position: relative;
  z-index: 1;
}

.venta-factura-company-logo {
  width: 2.6in;
  height: 1.3in;
  max-width: 100%;
}

.venta-factura-watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 0;
  width: 4.8in;
  height: 5.2in;
  max-width: 78%;
  object-fit: contain;
  opacity: 0.18;
  filter: brightness(0) saturate(100%) invert(82%) sepia(10%) saturate(650%) hue-rotate(174deg) brightness(101%) contrast(92%);
  transform: translate(-50%, -50%);
}

@media print {
  @page {
    size: 8.5in 11in;
    margin: 0.25in;
  }

  body.venta-factura-printing {
    margin: 0 !important;
  }

  body.venta-factura-printing * {
    visibility: hidden !important;
  }

  body.venta-factura-printing .venta-factura-page,
  body.venta-factura-printing .venta-factura-page * {
    visibility: visible !important;
  }

  body.venta-factura-printing .venta-factura-page {
    position: relative !important;
    display: block !important;
    width: 8in !important;
    max-width: none !important;
    min-height: 10.5in !important;
    height: auto !important;
    margin: 0 auto !important;
    border: 0 !important;
    padding: 0.15in !important;
    box-shadow: none !important;
    font-size: 9pt !important;
    line-height: 1.15 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  body.venta-factura-printing .venta-factura-content > header {
    margin-bottom: 0.15in !important;
    padding-bottom: 0.1in !important;
  }

  body.venta-factura-printing .venta-factura-content > header h1 {
    font-size: 22pt !important;
  }

  body.venta-factura-printing .venta-factura-content > header img.venta-factura-company-logo {
    width: 2.6in !important;
    height: 1.3in !important;
    max-height: none !important;
  }

  body.venta-factura-printing .venta-factura-page .venta-factura-watermark {
    width: 4.8in !important;
    height: 5.2in !important;
    max-width: 78% !important;
    max-height: none !important;
    opacity: 0.18 !important;
  }

  body.venta-factura-printing .venta-factura-content > div.mb-6 {
    margin-bottom: 0.15in !important;
    gap: 0.2in !important;
  }

  body.venta-factura-printing .venta-factura-page table {
    font-size: 8pt !important;
  }

  body.venta-factura-printing .venta-factura-page th,
  body.venta-factura-printing .venta-factura-page td {
    padding: 0.04in 0.06in !important;
  }

  body.venta-factura-printing .venta-factura-content > section {
    margin-top: 0.2in !important;
    gap: 0.2in !important;
  }

  body.venta-factura-printing .venta-factura-page img.issuer-signature {
    max-height: 0.45in !important;
  }

  body.venta-factura-printing .venta-factura-content > footer {
    margin-top: 0.15in !important;
    padding-top: 0.08in !important;
  }
}
</style>
