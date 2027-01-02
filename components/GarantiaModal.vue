<template>
  <div v-if="modelValue" class="fixed inset-0 z-[12000] flex items-center justify-center bg-black/50 p-3 sm:p-6">
    <button
      type="button"
      aria-label="Cerrar certificado de garantía"
      class="absolute inset-0 h-full w-full cursor-default"
      @click="close"
    ></button>

    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="garantia-title"
      class="relative z-10 flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl"
    >
      <header class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h2 id="garantia-title" class="text-xl font-bold text-gray-800">Certificado de propiedad y garantía</h2>
        <button type="button" class="rounded px-3 py-2 text-gray-600 hover:bg-gray-100" @click="close">Cerrar</button>
      </header>

      <div class="overflow-y-auto p-4 sm:p-6">
        <section v-if="warrantyProducts.length > 1 && !selectionConfirmed" class="mx-auto max-w-3xl rounded-lg border border-amber-200 bg-amber-50 p-5">
          <h3 class="mb-2 text-lg font-semibold text-amber-900">Selecciona el producto para generar la garantía</h3>
          <p class="mb-4 text-sm text-amber-800">Esta venta contiene {{ warrantyProducts.length }} productos con garantía.</p>
          <label for="garantia-producto" class="mb-1 block text-sm font-medium text-gray-700">Producto vendido</label>
          <select
            id="garantia-producto"
            v-model.number="selectedIndex"
            class="w-full rounded border border-gray-300 bg-white px-3 py-2"
          >
            <option :value="null" disabled>Selecciona un producto</option>
            <option v-for="entry in warrantyProducts" :key="entry.index" :value="entry.index">
              {{ entry.nombre }} · {{ entry.codigo || 'Sin código' }} · {{ entry.garantiaDias }} días
            </option>
          </select>
          <button type="button" class="mt-4 rounded bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50" :disabled="selectedIndex === null" @click="selectionConfirmed = true">
            Continuar
          </button>
        </section>

        <template v-else-if="selectedProduct">
          <section class="mb-5 grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div class="sm:col-span-2">
              <label for="garantia-cliente" class="mb-1 block text-sm font-medium text-gray-700">Nombre del cliente / razón social</label>
              <input id="garantia-cliente" v-model.trim="cliente.nombre" type="text" class="w-full rounded border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label for="garantia-identidad" class="mb-1 block text-sm font-medium text-gray-700">C.I. / NIT</label>
              <input id="garantia-identidad" v-model.trim="cliente.identidad" type="text" class="w-full rounded border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label for="garantia-telefono" class="mb-1 block text-sm font-medium text-gray-700">Teléfono</label>
              <input id="garantia-telefono" v-model.trim="cliente.telefono" type="text" class="w-full rounded border border-gray-300 px-3 py-2" />
            </div>
            <div class="sm:col-span-2">
              <label for="garantia-direccion" class="mb-1 block text-sm font-medium text-gray-700">Dirección</label>
              <input id="garantia-direccion" v-model.trim="cliente.direccion" type="text" class="w-full rounded border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label for="garantia-serie" class="mb-1 block text-sm font-medium text-gray-700">N.º de serie</label>
              <input id="garantia-serie" v-model.trim="numeroSerie" type="text" class="w-full rounded border border-gray-300 px-3 py-2" />
            </div>
            <div class="sm:col-span-2 lg:col-span-4">
              <label for="garantia-observaciones" class="mb-1 block text-sm font-medium text-gray-700">Observaciones / condiciones específicas</label>
              <textarea id="garantia-observaciones" v-model.trim="observaciones" rows="2" class="w-full rounded border border-gray-300 px-3 py-2"></textarea>
            </div>
          </section>

          <p v-if="loadingIssuer" class="mb-3 text-sm text-blue-700">Cargando datos y firma del usuario...</p>
          <p v-if="issuerError" class="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ issuerError }}</p>
          <p v-if="signatureError" class="mb-3 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{{ signatureError }}</p>

          <article ref="certificatePage" class="garantia-page mx-auto bg-white p-5 text-gray-900 shadow-sm sm:p-8">
            <header class="garantia-header">
              <div class="garantia-logo-frame">
                <img src="/cenitorr.png" alt="CENITORR S.R.L." class="garantia-logo" />
              </div>
              <div>
                <h1>CERTIFICADO DE PROPIEDAD<br />Y GARANTÍA</h1>
                <p>CENITORR S.R.L. &nbsp;|&nbsp; Electrodomésticos y equipos</p>
              </div>
            </header>

            <p class="my-4 text-sm">Kilo 12, calle 5ta, n.º 24, Sancti Spíritus, Cuba &nbsp;•&nbsp; WhatsApp: +53 5408 3778</p>

            <div class="garantia-grid garantia-meta">
              <div><strong>Certificado n.º</strong><span>{{ certificateNumber }}</span></div>
              <div><strong>Fecha de emisión</strong><span>{{ issueDate }}</span></div>
              <div><strong>Comprobante n.º</strong><span>{{ saleNumber }}</span></div>
            </div>

            <h2 class="garantia-section-title">01 &nbsp; DATOS DEL CLIENTE Y ENTREGA</h2>
            <div class="garantia-grid garantia-client">
              <div><strong>Nombre y apellidos / razón social</strong><span>{{ displayValue(cliente.nombre) }}</span></div>
              <div><strong>C.I. / NIT</strong><span>{{ displayValue(cliente.identidad) }}</span></div>
              <div><strong>Teléfono</strong><span>{{ displayValue(cliente.telefono) }}</span></div>
              <div><strong>Dirección</strong><span>{{ displayValue(cliente.direccion) }}</span></div>
              <div><strong>Fecha de entrega</strong><span>{{ deliveryDate }}</span></div>
            </div>

            <h2 class="garantia-section-title">02 &nbsp; EQUIPOS ENTREGADOS</h2>
            <div class="overflow-x-auto">
              <table class="garantia-table">
                <thead>
                  <tr><th>Marca</th><th>Producto / modelo</th><th>N.º de serie</th><th>Cant.</th><th>Precio</th><th>Importe</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{{ displayValue(productBrand) }}</td>
                    <td>{{ selectedProduct.nombre }}</td>
                    <td>{{ displayValue(numeroSerie) }}</td>
                    <td>{{ formatQuantity(selectedProduct.cantidad) }}</td>
                    <td>{{ formatMoney(selectedProduct.precio) }}</td>
                    <td>{{ formatMoney(productTotal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="garantia-grid garantia-totals">
              <div><strong>Moneda</strong><span>{{ currency }}</span></div>
              <div><strong>Subtotal</strong><span>{{ formatMoney(productTotal) }}</span></div>
              <div><strong>Descuento</strong><span>{{ formatMoney(0) }}</span></div>
              <div><strong>Total</strong><span>{{ formatMoney(productTotal) }}</span></div>
            </div>

            <h2 class="garantia-section-title">03 &nbsp; COBERTURA Y RECLAMACIONES</h2>
            <div class="garantia-grid garantia-coverage-meta">
              <div><strong>Plazo de garantía</strong><span>{{ selectedProduct.garantiaDias }} días</span></div>
              <div><strong>Válida desde</strong><span>{{ deliveryDate }}</span></div>
              <div><strong>Hasta</strong><span>{{ warrantyEndDate }}</span></div>
            </div>
            <div class="garantia-grid garantia-coverage">
              <section>
                <h3>Cobertura</h3>
                <p>Cubre defectos de fabricación o funcionamiento atribuibles al equipo dentro del plazo indicado. CENITORR evalúa el equipo y, cuando corresponda, repara sin cargo, sustituye el equipo o devuelve el importe, según proceda.</p>
                <p>Para reclamar, escribe al <strong>+53 5408 3778</strong> y presenta este certificado y el comprobante de compra. Indica el número de serie y describe la falla.</p>
              </section>
              <section>
                <h3>Exclusiones</h3>
                <p>No cubre daños causados por golpes, líquidos, transporte inadecuado, uso contrario al manual, instalación incorrecta, variaciones de voltaje, falta de mantenimiento o intervención no autorizada.</p>
                <p>Las exclusiones se aplican cuando la causa del daño está relacionada con la falla reclamada. Este certificado no limita los derechos del consumidor que correspondan.</p>
              </section>
            </div>

            <div class="garantia-observations">
              <strong>Observaciones / condiciones específicas por equipo</strong>
              <span>{{ displayValue(observaciones) }}</span>
            </div>

            <div class="garantia-signatures">
              <section>
                <div class="garantia-signature-image">
                  <img
                    v-if="issuerSignatureUrl"
                    :src="issuerSignatureUrl"
                    :alt="'Firma de ' + (issuerUser.nombre || 'usuario')"
                    @load="signatureImageLoaded = true"
                    @error="handleSignatureImageError"
                  />
                </div>
                <strong>Firma y sello de CENITORR S.R.L.</strong>
                <p>{{ displayValue(issuerUser.nombre) }} · {{ displayValue(issuerUser.cargo) }}</p>
              </section>
              <section>
                <div class="garantia-signature-image"></div>
                <strong>Firma del cliente / recibido</strong>
                <p>{{ displayValue(cliente.nombre) }}</p>
              </section>
            </div>
            <footer>Conserve este certificado junto con el comprobante de compra.</footer>
          </article>
        </template>
      </div>

      <footer class="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 px-5 py-4">
        <p v-if="printError" class="mr-auto text-sm text-red-600">{{ printError }}</p>
        <button type="button" class="rounded bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200" @click="close">Cerrar</button>
        <button
          v-if="selectedProduct && selectionConfirmed"
          type="button"
          class="rounded bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          :disabled="loadingIssuer || !!issuerError || !!signatureError || !issuerSignatureUrl || !signatureImageLoaded"
          @click="printCertificate"
        >
          Imprimir / Guardar PDF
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
const certificatePage = ref(null)
const selectedIndex = ref(null)
const selectionConfirmed = ref(false)
const cliente = ref({ nombre: '', identidad: '', telefono: '', direccion: '' })
const numeroSerie = ref('')
const observaciones = ref('')
const issuerUser = ref({ nombre: '', cargo: '' })
const issuerSignatureUrl = ref('')
const signatureImageLoaded = ref(false)
const loadingIssuer = ref(false)
const issuerError = ref('')
const signatureError = ref('')
const printError = ref('')
const issueDateValue = ref(new Date())

function getSaleLines(sale) {
  if (!sale) return []
  if (Array.isArray(sale)) return sale
  for (const key of ['ventas', 'items', 'lista', 'detalles', 'listaVenta', 'lista_venta']) {
    if (Array.isArray(sale[key])) return sale[key]
  }
  return sale.producto || sale.producto_detalle ? [sale] : []
}

function asProduct(line) {
  let product = line?.producto || line?.producto_detalle || line?.producto_obj || null
  if (typeof product === 'string') {
    try { product = JSON.parse(product) } catch (error) { product = null }
  }
  return product && typeof product === 'object' ? product : {}
}

const warrantyProducts = computed(() => getSaleLines(props.venta).flatMap((line, index) => {
  const product = asProduct(line)
  const warrantyDays = Number(line?.garantia_dias ?? line?.garantiaDias ?? line?.garantia
    ?? product.garantia_dias ?? product.garantiaDias ?? product.garantia ?? 0)
  if (!Number.isFinite(warrantyDays) || warrantyDays <= 0) return []
  const quantity = Number(line?.cantidad ?? line?.qty ?? 1)
  const price = Number(line?.precio_cobrado ?? line?.precio ?? line?.precio_unitario ?? 0)
  return [{
    index,
    line,
    product,
    nombre: product.nombre || line?.nombre_producto || line?.nombre || line?.productoNombre || 'Producto',
    codigo: product.codigo || line?.codigo || '',
    garantiaDias: warrantyDays,
    cantidad: Number.isFinite(quantity) ? quantity : 0,
    precio: Number.isFinite(price) ? price : 0
  }]
}))

const selectedProduct = computed(() =>
  warrantyProducts.value.find(entry => entry.index === selectedIndex.value) || null
)

watch(selectedIndex, index => {
  const entry = warrantyProducts.value.find(product => product.index === index)
  const line = entry?.line || {}
  const product = entry?.product || {}
  numeroSerie.value = line.numero_serie || line.numeroSerie || line.serie
    || product.numero_serie || product.numeroSerie || product.serie || ''
})

const productBrand = computed(() => selectedProduct.value?.product?.marca || selectedProduct.value?.line?.marca || '')
const productTotal = computed(() => selectedProduct.value ? selectedProduct.value.cantidad * selectedProduct.value.precio : 0)
const currency = computed(() => {
  const paymentType = String(selectedProduct.value?.line?.forma_pago || '').toLowerCase()
  return paymentType.includes('usd') ? 'USD' : 'CUP'
})
const issueDate = computed(() => formatDate(issueDateValue.value))
const deliveryDate = computed(() => {
  const date = selectedProduct.value?.line?.fecha_hora
    || (Array.isArray(props.venta) ? '' : props.venta?.fecha || props.venta?.createdAt || props.venta?.created_at)
  return formatDate(date || issueDateValue.value)
})
const warrantyEndDate = computed(() => {
  const start = selectedProduct.value?.line?.fecha_hora
    || (Array.isArray(props.venta) ? '' : props.venta?.fecha || props.venta?.createdAt || props.venta?.created_at)
  const end = start
    ? (/^\d{4}-\d{2}-\d{2}$/.test(start)
      ? new Date(Number(start.slice(0, 4)), Number(start.slice(5, 7)) - 1, Number(start.slice(8, 10)))
      : new Date(start))
    : new Date(issueDateValue.value)
  if (Number.isNaN(end.getTime())) return '—'
  end.setDate(end.getDate() + (selectedProduct.value?.garantiaDias || 0))
  return formatDate(end)
})
const saleNumber = computed(() => {
  const sale = Array.isArray(props.venta) ? {} : (props.venta || {})
  return sale.codigo || sale.folio || sale.id_lista_venta || sale.id_lista || sale.id
    || selectedProduct.value?.line?.id_venta || '—'
})
const certificateNumber = computed(() => `${saleNumber.value}-GAR`)

function displayValue(value) {
  const text = String(value ?? '').trim()
  return text || '____________________________'
}

function formatDate(value) {
  const dateOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = value instanceof Date
    ? new Date(value)
    : dateOnly
      ? new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
      : new Date(value)
  return Number.isNaN(date.getTime()) ? String(value || '—') : date.toLocaleDateString('es-ES')
}

function formatMoney(value) {
  const amount = Number(value)
  return `${(Number.isFinite(amount) ? amount : 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency.value}`
}

function formatQuantity(value) {
  return Number(value || 0).toLocaleString('es-ES', { maximumFractionDigits: 2 })
}

function resolveBackendImageUrl(url) {
  if (!url || /^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  return `${(config.public.backendHost || '').replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`
}

async function loadIssuerData() {
  loadingIssuer.value = true
  issuerError.value = ''
  signatureError.value = ''
  issuerSignatureUrl.value = ''
  signatureImageLoaded.value = false
  issuerUser.value = { nombre: '', cargo: '' }
  try {
    const storedUser = localStorage.getItem('usuario')
    if (!storedUser) throw new Error('No se pudo identificar al usuario de la sesión.')
    let sessionUser
    try { sessionUser = JSON.parse(storedUser) } catch (error) {
      throw new Error('Los datos del usuario de la sesión no son válidos.')
    }
    const userId = sessionUser?.id_usuario
    if (userId === undefined || userId === null || userId === '') {
      throw new Error('El usuario de la sesión no tiene un identificador válido.')
    }
    const token = localStorage.getItem('token')
    const headers = { ...(token ? { Authorization: token } : {}), Accept: 'application/json' }
    const userResponse = await fetch(`${config.public.backendHost}/usuario/${encodeURIComponent(userId)}`, { headers })
    if (!userResponse.ok) throw new Error(`No se pudieron cargar los datos del usuario (${userResponse.status})`)
    const userData = await userResponse.json()
    const userRecord = userData?.usuario || (Array.isArray(userData?.data) ? userData.data[0] : userData?.data) || userData
    issuerUser.value = {
      nombre: userRecord?.nombre || userRecord?.nombre_usuario || '',
      cargo: userRecord?.cargo || ''
    }

    const signatureResponse = await fetch(
      `${config.public.backendHost}/config/firmas?id_usuario=${encodeURIComponent(userId)}`,
      { headers }
    )
    if (signatureResponse.status === 404 || signatureResponse.status === 204) {
      signatureError.value = 'No hay una firma registrada para este usuario. Configúrala antes de imprimir el certificado.'
      return
    }
    if (!signatureResponse.ok) throw new Error(`No se pudo consultar la firma del usuario (${signatureResponse.status})`)
    const signatureData = await signatureResponse.json()
    const signature = Array.isArray(signatureData?.firmas)
      ? signatureData.firmas.find(item => String(item.id_usuario) === String(userId))
      : null
    if (!signature?.url) {
      signatureError.value = 'No hay una firma registrada para este usuario. Configúrala antes de imprimir el certificado.'
      return
    }
    issuerSignatureUrl.value = resolveBackendImageUrl(signature.url)
  } catch (error) {
    console.error('Error al cargar los datos y la firma del emisor del certificado:', error)
    issuerError.value = error.message || 'No se pudieron cargar los datos y la firma del emisor.'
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

async function printCertificate() {
  printError.value = ''
  if (!certificatePage.value) {
    printError.value = 'No se encontró la vista previa del certificado para imprimir.'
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
  printWindow.document.open()
  printWindow.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Certificado de garantía</title>${stylesheets}${inlineStyles}</head><body class="garantia-printing">${certificatePage.value.outerHTML}</body></html>`)
  printWindow.document.close()
  try {
    await Promise.all(Array.from(printWindow.document.images).map(image => image.decode()))
    printWindow.focus()
    printWindow.print()
  } catch (error) {
    console.error('Error al preparar el certificado para imprimir:', error)
    printError.value = 'No se pudo preparar el certificado para imprimir.'
  } finally {
    printWindow.close()
  }
}

watch(() => props.modelValue, async isOpen => {
  if (!isOpen) return
  cliente.value = { nombre: '', identidad: '', telefono: '', direccion: '' }
  numeroSerie.value = ''
  observaciones.value = ''
  issueDateValue.value = new Date()
  selectedIndex.value = warrantyProducts.value.length === 1 ? warrantyProducts.value[0].index : null
  selectionConfirmed.value = warrantyProducts.value.length === 1
  printError.value = ''
  await loadIssuerData()
})
</script>

<style>
.garantia-page {
  width: 100%;
  max-width: 8.5in;
  min-height: 11in;
  font-family: Arial, sans-serif;
  font-size: 10pt;
  line-height: 1.35;
}
.garantia-header {
  display: grid;
  grid-template-columns: 1.44in 1fr;
  align-items: center;
  gap: 0.25in;
  padding: 0.2in;
  border-bottom: 5px solid #b99a50;
  color: #fff;
  background: #211f1a;
}
.garantia-logo-frame {
  position: relative;
  width: 1.44in;
  height: 0.96in;
  overflow: hidden;
}
.garantia-logo {
  position: absolute;
  top: -0.192in;
  left: 0;
  width: 1.44in;
  height: 1.44in;
  max-width: none;
  object-fit: fill;
}
.garantia-header h1 {
  margin: 0;
  font-size: 23pt;
  font-weight: 700;
  line-height: 1.15;
}
.garantia-header p { margin: 0.08in 0 0; font-size: 11pt; }
.garantia-grid { display: grid; gap: 0.18in 0.3in; }
.garantia-grid > div { display: flex; flex-direction: column; min-width: 0; }
.garantia-grid strong { margin-bottom: 0.14in; }
.garantia-grid span { min-height: 0.3in; border-bottom: 1px solid #d5d0c5; overflow-wrap: anywhere; }
.garantia-meta { grid-template-columns: repeat(3, 1fr); margin: 0.2in 0; }
.garantia-client { grid-template-columns: 2fr 1fr 1fr; margin: 0.12in 0 0.2in; }
.garantia-client > div:nth-child(4) { grid-column: span 2; }
.garantia-section-title {
  margin: 0.15in 0 0;
  padding: 0.08in 0.12in;
  color: #8b6d35;
  background: #f5f2eb;
  font-size: 11pt;
  font-weight: 700;
}
.garantia-table { width: 100%; margin-top: 0.12in; border-collapse: collapse; }
.garantia-table th { padding: 0.09in 0.07in; color: #fff; background: #211f1a; text-align: left; }
.garantia-table td { min-height: 0.35in; padding: 0.08in 0.07in; border: 1px solid #d5d0c5; overflow-wrap: anywhere; }
.garantia-totals { grid-template-columns: repeat(4, 1fr); margin: 0.12in 0 0.2in; }
.garantia-coverage-meta { grid-template-columns: repeat(3, 1fr); margin: 0.12in 0; }
.garantia-coverage { grid-template-columns: 1fr 1fr; margin-top: 0.15in; }
.garantia-coverage section + section { padding-left: 0.2in; border-left: 1px solid #d5d0c5; }
.garantia-coverage h3 { margin-bottom: 0.08in; font-size: 12pt; font-weight: 700; }
.garantia-coverage p { margin: 0 0 0.1in; }
.garantia-observations { display: flex; flex-direction: column; gap: 0.12in; margin-top: 0.2in; }
.garantia-observations span { min-height: 0.45in; border-bottom: 1px solid #d5d0c5; }
.garantia-signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5in; margin-top: 0.25in; }
.garantia-signatures section { text-align: center; }
.garantia-signature-image { display: flex; height: 0.7in; align-items: flex-end; justify-content: center; margin-bottom: 0.07in; border-bottom: 1px solid #d5d0c5; }
.garantia-signature-image img { max-width: 2in; max-height: 0.65in; object-fit: contain; }
.garantia-signatures p { min-height: 0.2in; margin-top: 0.04in; font-size: 8pt; }
.garantia-page footer { margin-top: 0.15in; padding-top: 0.08in; border-top: 1px solid #d5d0c5; color: #8b6d35; }
@media print {
  @page { size: letter; margin: 0.2in; }
  body.garantia-printing { margin: 0 !important; }
  body.garantia-printing * { visibility: hidden !important; }
  body.garantia-printing .garantia-page,
  body.garantia-printing .garantia-page * { visibility: visible !important; }
  body.garantia-printing .garantia-page {
    display: block !important;
    width: 8.1in !important;
    max-width: none !important;
    min-height: 0 !important;
    margin: 0 auto !important;
    padding: 0.02in !important;
    box-shadow: none !important;
    font-size: 7pt !important;
    line-height: 1.08 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  body.garantia-printing .garantia-header { grid-template-columns: 1.44in 1fr !important; gap: 0.16in !important; padding: 0.08in !important; }
  body.garantia-printing .garantia-header h1 { font-size: 16pt !important; }
  body.garantia-printing .garantia-header p { margin-top: 0.04in !important; font-size: 8pt !important; }
  body.garantia-printing .garantia-logo-frame { width: 1.44in !important; height: 0.96in !important; }
  body.garantia-printing .garantia-logo { top: -0.192in !important; width: 1.44in !important; height: 1.44in !important; }
  body.garantia-printing .garantia-page > p { margin: 0.07in 0 !important; }
  body.garantia-printing .garantia-grid { gap: 0.07in 0.18in !important; }
  body.garantia-printing .garantia-grid strong { margin-bottom: 0.05in !important; }
  body.garantia-printing .garantia-grid span { min-height: 0.2in !important; }
  body.garantia-printing .garantia-meta { margin: 0.08in 0 !important; }
  body.garantia-printing .garantia-client { margin: 0.06in 0 0.1in !important; }
  body.garantia-printing .garantia-section-title { margin-top: 0.07in !important; padding: 0.04in 0.08in !important; font-size: 8pt !important; }
  body.garantia-printing .garantia-table { margin-top: 0.05in !important; }
  body.garantia-printing .garantia-table th,
  body.garantia-printing .garantia-table td { padding: 0.04in !important; }
  body.garantia-printing .garantia-totals { margin: 0.06in 0 0.1in !important; }
  body.garantia-printing .garantia-coverage-meta { margin: 0.06in 0 !important; }
  body.garantia-printing .garantia-coverage { margin-top: 0.07in !important; }
  body.garantia-printing .garantia-coverage section + section { padding-left: 0.12in !important; }
  body.garantia-printing .garantia-coverage h3 { margin-bottom: 0.04in !important; font-size: 8pt !important; }
  body.garantia-printing .garantia-coverage p { margin-bottom: 0.05in !important; }
  body.garantia-printing .garantia-observations { gap: 0.05in !important; margin-top: 0.1in !important; }
  body.garantia-printing .garantia-observations span { min-height: 0.25in !important; }
  body.garantia-printing .garantia-signatures { gap: 0.3in !important; margin-top: 0.1in !important; }
  body.garantia-printing .garantia-signature-image { height: 0.45in !important; margin-bottom: 0.03in !important; }
  body.garantia-printing .garantia-signature-image img { max-height: 0.4in !important; }
  body.garantia-printing .garantia-signatures p { min-height: 0.12in !important; margin-top: 0.02in !important; }
  body.garantia-printing .garantia-page footer { margin-top: 0.07in !important; padding-top: 0.04in !important; }
}
</style>
