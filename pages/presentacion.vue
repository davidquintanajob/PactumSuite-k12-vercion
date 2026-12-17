<template>
  <!-- Componente con espacio de nombres local: `.pactum-local` -->
  <div class="pactum-local min-h-screen flex flex-col bg-neutral">
    <SeoMeta
      title="Catálogo de Productos - Pactum"
      description="Consulta todos nuestros productos disponibles, precios y ofertas."
      canonical="/presentacion"
    />

    <!-- Banner de estado -->
    <div v-if="errorBanner" class="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-none">
      <MessageBanner 
        :title="errorBanner.title" 
        :description="errorBanner.description" 
        :type="errorBanner.type"
        @close="errorBanner = null" 
        class="pointer-events-auto" 
      />
    </div>

    <!-- Layout de dos columnas -->
    <div class="catalog-layout flex w-full flex-1 h-full">
      <!-- COLUMNA IZQUIERDA: Dos columnas (listas) que contienen todos los elementos -->
      <div ref="leftScrollRef" class="catalog-products-panel w-3/5 h-full bg-surface backdrop-blur-sm border-r border-border overflow-auto custom-scrollbar">
        <div class="p-4">
          <section class="mb-4">
            <div class="featured-products-grid">
              <div
                v-for="slot in leftFeaturedSlots"
                :key="slot.index"
                class="featured-product-card featured-product-card-left bg-surface/50 rounded-xl overflow-hidden hover:bg-surface/80 transition"
              >
                <button
                  type="button"
                  class="featured-card-select"
                  :aria-label="slot.producto ? `Cambiar destacado ${slot.producto.nombre}` : 'Seleccionar producto destacado'"
                  @click="openFeaturedPicker(slot.index)"
                >
                  <div v-if="slot.producto" class="featured-product-content">
                    <img
                      :src="getImagenUrl(slot.producto.foto)"
                      :alt="slot.producto.nombre"
                      class="featured-product-image"
                      @error="handleImageError"
                      loading="lazy"
                    />
                    <span class="featured-product-details">
                      <span class="featured-product-name">{{ slot.producto.nombre }}</span>
                      <span v-if="slot.producto.precio_usd" class="featured-product-code">
                        Código {{ formatearPrecioUSD(slot.producto.precio_usd) }}
                      </span>
                      <span class="featured-product-price">
                        ${{ formatearPrecioCUP(slot.producto.precio) }}
                      </span>
                    </span>
                  </div>
                  <span v-else class="featured-product-name">+ Seleccionar</span>
                </button>
                <button
                  v-if="slot.producto"
                  type="button"
                  class="featured-remove-button"
                  :aria-label="`Quitar ${slot.producto.nombre} de destacados`"
                  title="Quitar de destacados"
                  :disabled="savingFeatured"
                  @click="removeFeaturedAt(slot.index)"
                >
                  &times;
                </button>
              </div>
            </div>
          </section>

          <div v-if="isLoading" class="space-y-2">
            <div v-for="i in 10" :key="i" class="h-12 bg-border/50 rounded animate-pulse"></div>
          </div>
          <div v-else-if="productosSinDestacar.length === 0" class="text-center py-10 text-textSoft">
            {{ productosFiltrados.length > 0 ? 'Todos los productos están destacados' : 'No hay productos disponibles' }}
          </div>
          <div v-else class="tables-wrapper flex gap-4">
            <table v-for="(col, idx) in leftCols" :key="idx" class="text-sm left-table">
              <thead class="sticky top-0 bg-primary/10 backdrop-blur-md rounded-t-lg">
                <tr class="border-b border-border">
                  <th class="py-3 px-2 font-semibold text-primary nombre-col">Producto</th>
                  <th class="py-2 px-2 font-semibold text-primary cup-col whitespace-nowrap text-sm">Precio (C/U)</th>
                  <th class="py-3 px-2 font-semibold text-primary usd-col">Código</th>
                </tr>
              </thead>
              <tbody class="chunk-body auto-scroll-container">
                <tr 
                  v-for="producto in col" 
                  :key="producto.id_producto" 
                  class="row-item border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                  @click="openModal(producto)"
                >
                  <td class="cell nombre">
                    <div class="font-medium text-textBase line-clamp-2">{{ producto.nombre }}</div>
                  </td>
                  <td class="cell cup text-right font-bold text-accent">${{ formatearPrecioCUP(producto.precio) }}</td>
                  <td class="cell usd text-right font-medium font-mono text-primary">{{ formatearPrecioUSD(producto.precio_usd) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- COLUMNA DERECHA: 10 espacios fijos para productos destacados -->
      <div class="catalog-featured-panel w-2/5 h-full overflow-hidden bg-surface p-3">
        <div v-if="isLoading" class="featured-products-grid featured-products-grid-right">
          <div v-for="i in 10" :key="i" class="rounded-xl bg-surface animate-pulse">
            <div class="h-16 bg-border/30"></div>
            <div class="m-2 h-3 bg-border/50 rounded"></div>
          </div>
        </div>
        <div v-else class="featured-products-grid featured-products-grid-right">
          <div
            v-for="slot in rightFeaturedSlots"
            :key="slot.index"
            class="featured-product-card featured-product-card-right rounded-xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
          >
            <button
              type="button"
              class="featured-card-select"
              :aria-label="slot.producto ? `Cambiar destacado ${slot.producto.nombre}` : 'Seleccionar producto destacado'"
              @click="openFeaturedPicker(slot.index)"
            >
              <div v-if="slot.producto" class="featured-product-content">
                <img
                  :src="getImagenUrl(slot.producto.foto)"
                  :alt="slot.producto.nombre"
                  class="featured-product-image"
                  loading="lazy"
                  decoding="async"
                  @error="handleImageError"
                />
                <span class="featured-product-details">
                  <span class="featured-product-name">{{ slot.producto.nombre }}</span>
                  <span v-if="slot.producto.precio_usd" class="featured-product-code">
                    Código {{ formatearPrecioUSD(slot.producto.precio_usd) }}
                  </span>
                  <span class="featured-product-price">
                    ${{ formatearPrecioCUP(slot.producto.precio) }}
                  </span>
                </span>
              </div>
              <span v-else class="featured-product-name">+ Seleccionar</span>
            </button>
            <button
              v-if="slot.producto"
              type="button"
              class="featured-remove-button"
              :aria-label="`Quitar ${slot.producto.nombre} de destacados`"
              title="Quitar de destacados"
              :disabled="savingFeatured"
              @click.stop="removeFeaturedAt(slot.index)"
            >
              &times;
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Selector de producto destacado -->
    <div
      v-if="showFeaturedPicker"
      class="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      @click.self="closeFeaturedPicker"
    >
      <div class="bg-surface rounded-xl max-w-lg w-full max-h-[85vh] overflow-hidden shadow-2xl border border-border">
        <div class="flex items-center justify-between p-4 border-b border-border">
          <h2 class="text-lg font-bold text-accent">Seleccionar producto destacado</h2>
          <button type="button" class="text-textSoft hover:text-accent text-2xl" aria-label="Cerrar" @click="closeFeaturedPicker">
            &times;
          </button>
        </div>
        <div class="p-4">
          <input
            v-model="featuredSearch"
            type="search"
            placeholder="Buscar producto..."
            class="w-full rounded-lg border border-border bg-neutral px-3 py-2 text-textBase"
          />
          <button
            v-if="featuredPickerIndex !== null && featuredIds[featuredPickerIndex]"
            type="button"
            class="mt-3 text-sm text-danger hover:underline"
            :disabled="savingFeatured"
            @click="removeFeaturedProduct"
          >
            Quitar de destacados
          </button>
          <div class="mt-3 max-h-[55vh] overflow-y-auto custom-scrollbar">
            <button
              v-for="producto in productosDisponiblesParaDestacar"
              :key="producto.id_producto"
              type="button"
              class="flex w-full items-center gap-3 border-b border-border/50 p-2 text-left hover:bg-primary/5 disabled:opacity-50"
              :disabled="savingFeatured"
              @click="selectFeaturedProduct(producto)"
            >
              <img :src="getImagenUrl(producto.foto)" :alt="producto.nombre" class="h-12 w-12 rounded object-contain bg-border/20" @error="handleImageError" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium text-textBase">{{ producto.nombre }}</span>
                <span class="text-xs text-accent">${{ formatearPrecioCUP(producto.precio) }}</span>
              </span>
            </button>
            <p v-if="productosDisponiblesParaDestacar.length === 0" class="py-6 text-center text-sm text-textSoft">
              No hay productos disponibles para agregar.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de detalle del producto -->
    <div v-if="showModal" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="closeModal">
      <div class="bg-surface rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-border relative animate-fadeIn">
        <button 
          @click="closeModal"
          class="absolute top-3 right-3 text-textSoft hover:text-accent transition-colors text-2xl leading-none p-1 z-10"
          aria-label="Cerrar"
        >
          &times;
        </button>

        <div class="p-6">
          <div class="flex flex-col md:flex-row gap-6">
            <div class="md:w-1/2 flex-shrink-0">
              <img 
                :src="getImagenUrl(selectedProductoModal?.foto)" 
                :alt="selectedProductoModal?.nombre"
                class="w-full h-auto object-contain rounded-lg bg-border/20 p-2 cursor-pointer hover:brightness-90 transition"
                @error="handleImageError"
                @click="openImagePreview(getImagenUrl(selectedProductoModal?.foto), selectedProductoModal)"
              />
            </div>
            <div class="md:w-1/2 space-y-4">
              <h2 class="text-2xl font-bold text-accent">{{ selectedProductoModal?.nombre }}</h2>
              <p class="text-sm text-primary">Código: {{ selectedProductoModal?.codigo }}</p>
              <p class="text-sm text-textSoft">Unidad de medida: {{ selectedProductoModal?.unidadMedida }}</p>
              <div class="flex items-baseline gap-3">
                <span class="text-3xl font-extrabold text-accent">${{ formatearPrecio(selectedProductoModal?.precio) }}</span>
                <span v-if="selectedProductoModal?.precio_usd" class="text-sm text-primary">
                  (Código {{ formatearPrecioUSD(selectedProductoModal.precio_usd) }})
                </span>
              </div>
              <div class="flex flex-wrap gap-2 mt-2">
                <span class="px-3 py-1 rounded-full text-xs font-bold" :class="selectedProductoModal?.cantidadExistencia > 0 ? 'bg-green-500/20 text-green-400' : 'bg-danger/20 text-danger'">
                  {{ selectedProductoModal?.cantidadExistencia > 0 ? `Disponible (${formatearNumero(selectedProductoModal.cantidadExistencia, 0)})` : 'Agotado' }}
                </span>
                <span v-if="selectedProductoModal?.garantia_dias > 0" class="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400">
                  Garantía: {{ formatearNumero(selectedProductoModal.garantia_dias, 0) }} días
                </span>
                <span v-if="selectedProductoModal?.tipoProducto" class="px-3 py-1 rounded-full text-xs font-bold bg-primary/20 text-primary">
                  {{ selectedProductoModal.tipoProducto }}
                </span>
              </div>
              <div v-if="selectedProductoModal?.nota" class="mt-2 text-sm text-textSoft border-t border-border pt-2">
                <span class="font-semibold">Nota:</span> {{ selectedProductoModal.nota }}
              </div>
              <div v-if="selectedProductoModal?.galerias && selectedProductoModal.galerias.length > 0" class="mt-4">
                <p class="text-xs text-textSoft mb-1">Galería de imágenes:</p>
                <div class="flex gap-2 overflow-x-auto pb-2">
                  <img 
                    v-for="(img, idx) in selectedProductoModal.galerias" 
                    :key="idx"
                    :src="getImagenUrl(img)"
                    alt="Galería"
                    class="w-16 h-16 object-cover rounded-md border border-border/50 flex-shrink-0 cursor-pointer hover:brightness-90 transition"
                    @error="handleImageError"
                    @click="openImagePreview(getImagenUrl(img), selectedProductoModal)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <div v-if="previewImage" class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-sm" @click.self="closeImagePreview">
      <button 
        @click="closeImagePreview"
        class="absolute top-4 right-4 text-white hover:text-accent transition-colors text-4xl leading-none p-2"
        aria-label="Cerrar imagen"
      >
        &times;
      </button>
      <div class="relative max-w-[95vw] max-h-[95vh]">
        <img 
          :src="previewImage" 
          alt="Vista ampliada"
          class="max-w-[95vw] max-h-[95vh] object-contain rounded-lg shadow-2xl"
        />
        <div v-if="previewProducto?.garantia_dias > 0" 
             class="absolute bottom-4 right-4 bg-yellow-500 text-black text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
          Garantía: {{ formatearNumero(previewProducto.garantia_dias, 0) }} días
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import SeoMeta from '@/components/SeoMeta.vue';
import MessageBanner from '@/components/MessageBanner.vue';

const config = useRuntimeConfig();
const productos = ref([]);
const isLoading = ref(false);
const errorBanner = ref(null);
const leftScrollRef = ref(null);
const featuredIds = ref([]);
const showFeaturedPicker = ref(false);
const featuredPickerIndex = ref(null);
const featuredSearch = ref('');
const savingFeatured = ref(false);
const MAX_FEATURED_PRODUCTS = 14;

// Estado del modal
const showModal = ref(false);
const selectedProductoModal = ref(null);
let autoCloseTimeout = null;

// Estado del lightbox
const previewImage = ref(null);
const previewProducto = ref(null);
let previewCloseTimeout = null;

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="%239ca3af"%3E%3Cpath stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /%3E%3C/svg%3E';

const productosFiltrados = computed(() => {
  return productos.value.slice().sort((a, b) => {
    if (!a || !b) return 0;
    return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' });
  });
});

const normalizeFeaturedIds = (entries) => {
  if (!Array.isArray(entries)) return [];
  return [...new Set(entries
    .map(entry => Number(entry && typeof entry === 'object' ? entry.id_producto : entry))
    .filter(id => Number.isInteger(id) && id > 0))]
    .slice(0, MAX_FEATURED_PRODUCTS);
};

const productosDestacados = computed(() => {
  return featuredIds.value
    .map(id => productosFiltrados.value.find(producto => Number(producto.id_producto) === id))
    .filter(Boolean);
});

const featuredSlots = computed(() => Array.from({ length: MAX_FEATURED_PRODUCTS }, (_, index) => ({
  index,
  producto: productosDestacados.value[index] || null,
})));

const leftFeaturedSlots = computed(() => featuredSlots.value.slice(0, 4));
const rightFeaturedSlots = computed(() => featuredSlots.value.slice(4));

const productosSinDestacar = computed(() => productosFiltrados.value.filter(
  producto => !featuredIds.value.includes(Number(producto.id_producto))
));

const productosDisponiblesParaDestacar = computed(() => {
  const search = featuredSearch.value.trim().toLocaleLowerCase('es');
  const currentId = featuredPickerIndex.value === null ? null : featuredIds.value[featuredPickerIndex.value];
  return productosFiltrados.value.filter(producto => {
    const id = Number(producto.id_producto);
    const alreadyFeatured = featuredIds.value.includes(id) && id !== currentId;
    return !alreadyFeatured && String(producto.nombre || '').toLocaleLowerCase('es').includes(search);
  });
});

const leftCols = computed(() => {
  const arr = productosSinDestacar.value || [];
  const n = arr.length;
  if (n === 0) return [[], []];
  const half = Math.ceil(n / 2);
  return [arr.slice(0, half), arr.slice(half)];
});

const getImagenUrl = (fotoPath) => {
  if (!fotoPath) return PLACEHOLDER_IMG;
  if (fotoPath.startsWith('http')) return fotoPath;
  const baseUrl = config.public.backendHost;
  return `${baseUrl}${fotoPath}`;
};

// Agrupa siempre cada tres cifras, incluso cuando el locale omite el separador en cuatro dígitos.
const formatearNumero = (value, decimales = 2, locale = 'es-ES') => {
  if (value === undefined || value === null) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  const parts = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).formatToParts(num);
  const integer = parts
    .filter(part => part.type === 'integer')
    .map(part => part.value)
    .join('');
  const groupedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  let integerWritten = false;
  return parts.map(part => {
    if (part.type === 'integer') {
      if (integerWritten) return '';
      integerWritten = true;
      return groupedInteger;
    }
    return part.type === 'group' ? '' : part.value;
  }).join('');
};

const formatearPrecio = (value) => formatearNumero(value, 2);
const formatearPrecioCUP = (value) => formatearNumero(value, 0);
const formatearPrecioUSD = (value) => formatearNumero(value, 2);

const handleImageError = (event) => {
  event.target.src = PLACEHOLDER_IMG;
  event.target.onerror = null;
};

const openModal = (producto) => {
  if (!producto) return;
  selectedProductoModal.value = producto;
  showModal.value = true;
  if (autoCloseTimeout) clearTimeout(autoCloseTimeout);
  autoCloseTimeout = setTimeout(() => {
    closeModal();
  }, 10000);
};

const closeModal = () => {
  showModal.value = false;
  if (autoCloseTimeout) {
    clearTimeout(autoCloseTimeout);
    autoCloseTimeout = null;
  }
  closeImagePreview();
  setTimeout(() => {
    if (!showModal.value) selectedProductoModal.value = null;
  }, 300);
};

const openImagePreview = (url, producto) => {
  if (!url || url === PLACEHOLDER_IMG) return;
  previewImage.value = url;
  previewProducto.value = producto || null;
  if (previewCloseTimeout) clearTimeout(previewCloseTimeout);
  previewCloseTimeout = setTimeout(() => {
    closeImagePreview();
  }, 10000);
};

const closeImagePreview = () => {
  previewImage.value = null;
  previewProducto.value = null;
  if (previewCloseTimeout) {
    clearTimeout(previewCloseTimeout);
    previewCloseTimeout = null;
  }
};

// Auto-scroll de las listas largas del catálogo
let scrollIntervals = {};

const startAutoScroll = (containerRefOrElement, side) => {
  const container = containerRefOrElement && containerRefOrElement.value ? containerRefOrElement.value : containerRefOrElement;
  if (!container) return;
  const step = 0.8;

  const scroll = () => {
    if (!container) return;
    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 0) return;

    let newScrollTop = container.scrollTop + step;
    if (newScrollTop >= maxScroll) {
      container.scrollTop = 0;
    } else {
      container.scrollTop = newScrollTop;
    }
  };

  if (scrollIntervals[side]) clearInterval(scrollIntervals[side]);
  scrollIntervals[side] = setInterval(scroll, 30);
};

const stopAutoScroll = (side = null) => {
  if (side) {
    if (scrollIntervals[side]) {
      clearInterval(scrollIntervals[side]);
      delete scrollIntervals[side];
    }
  } else {
    Object.keys(scrollIntervals).forEach(s => {
      clearInterval(scrollIntervals[s]);
      delete scrollIntervals[s];
    });
  }
};

const initAutoScroll = () => {
  stopAutoScroll();
  nextTick(() => {
    setTimeout(() => {
      if (leftScrollRef.value && productosFiltrados.value.length > 0) {
        const bodies = leftScrollRef.value.querySelectorAll('tbody.chunk-body');
        bodies.forEach((b, i) => {
          if (b && b.scrollHeight > b.clientHeight) {
            startAutoScroll(b, `left-table-${i}`);
          }
        });
      }
    }, 400);
  });
};

const loadFeaturedProducts = async () => {
  let storedIds = [];
  try {
    const stored = localStorage.getItem('productos_destacados');
    storedIds = stored ? normalizeFeaturedIds(JSON.parse(stored)) : [];
  } catch (error) {
    console.warn('No se pudieron leer los productos destacados locales:', error);
  }

  try {
    const response = await fetch(`${config.public.backendHost}/config/json`, {
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      console.warn('No se pudieron cargar los productos destacados desde config.json.');
      featuredIds.value = storedIds.filter(id => productosFiltrados.value.some(producto => Number(producto.id_producto) === id));
      return;
    }

    const data = await response.json();
    featuredIds.value = normalizeFeaturedIds(data?.productos || [])
      .filter(id => productosFiltrados.value.some(producto => Number(producto.id_producto) === id));
    localStorage.setItem('productos_destacados', JSON.stringify(
      featuredIds.value.map(id => {
        const producto = productosFiltrados.value.find(item => Number(item.id_producto) === id);
        return { id_producto: id, nombre: producto?.nombre || '' };
      })
    ));
  } catch (error) {
    console.error('Error al cargar productos destacados:', error);
    featuredIds.value = storedIds.filter(id => productosFiltrados.value.some(producto => Number(producto.id_producto) === id));
  }
};

const openFeaturedPicker = (index) => {
  featuredPickerIndex.value = index;
  featuredSearch.value = '';
  showFeaturedPicker.value = true;
};

const closeFeaturedPicker = () => {
  showFeaturedPicker.value = false;
  featuredPickerIndex.value = null;
  featuredSearch.value = '';
};

const persistFeaturedProducts = async (nextIds) => {
  savingFeatured.value = true;
  try {
    const productosParaGuardar = nextIds.map(id => {
      const producto = productosFiltrados.value.find(item => Number(item.id_producto) === id);
      return producto ? { id_producto: id, nombre: producto.nombre } : null;
    }).filter(Boolean);

    const response = await fetch(`${config.public.backendHost}/config/json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ productos: productosParaGuardar }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    try {
      localStorage.setItem('productos_destacados', JSON.stringify(productosParaGuardar));
    } catch (storageError) {
      console.warn('No se pudieron guardar localmente los productos destacados:', storageError);
    }
    featuredIds.value = nextIds;
    errorBanner.value = null;
    return true;
  } catch (error) {
    console.error('Error al guardar productos destacados:', error);
    errorBanner.value = {
      title: 'No se guardaron los destacados',
      description: 'No se pudo actualizar la lista. Intenta nuevamente.',
      type: 'error',
    };
    return false;
  } finally {
    savingFeatured.value = false;
  }
};

const selectFeaturedProduct = async (producto) => {
  if (featuredPickerIndex.value === null) return;
  const nextIds = [...featuredIds.value];
  const targetIndex = Math.min(featuredPickerIndex.value, nextIds.length);
  if (targetIndex === nextIds.length) nextIds.push(Number(producto.id_producto));
  else nextIds[targetIndex] = Number(producto.id_producto);
  if (await persistFeaturedProducts(nextIds)) closeFeaturedPicker();
};

const removeFeaturedAt = async (index) => {
  if (savingFeatured.value || index < 0 || index >= featuredIds.value.length) return false;
  const nextIds = [...featuredIds.value];
  nextIds.splice(index, 1);
  return persistFeaturedProducts(nextIds);
};

const removeFeaturedProduct = async () => {
  if (featuredPickerIndex.value === null) return;
  if (await removeFeaturedAt(featuredPickerIndex.value)) closeFeaturedPicker();
};

const fetchProductos = async () => {
  isLoading.value = true;
  errorBanner.value = null;

  try {
    const response = await fetch(`${config.public.backendHost}/Producto`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const productosRaw = Array.isArray(data) ? data : (Array.isArray(data.data) ? data.data : []);
    productos.value = productosRaw.filter(p => Number(p.cantidadExistencia || 0) > 0);
    await loadFeaturedProducts();
  } catch (error) {
    console.error('Error al cargar productos:', error);
    errorBanner.value = {
      title: 'Error de conexión',
      description: 'No se pudieron cargar los productos. Intenta más tarde.',
      type: 'error'
    };
    productos.value = [];
  } finally {
    isLoading.value = false;
    initAutoScroll();
  }
};

onMounted(() => {
  fetchProductos();
});

onBeforeUnmount(() => {
  stopAutoScroll();
  if (autoCloseTimeout) clearTimeout(autoCloseTimeout);
  if (previewCloseTimeout) clearTimeout(previewCloseTimeout);
});
</script>

<style scoped>
/* Animación para el modal */
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.min-h-screen {
  height: 100vh;
  overflow: hidden;
}

.auto-scroll-container {
  scroll-behavior: auto !important;
}

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #D4A017 #111111;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 10px;
  height: 10px;
  background: #111111;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(58, 43, 8, 0.15);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(212, 160, 23, 0.8);
  border-radius: 9999px;
  border: 2px solid #111111;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #F4C542;
}

/* Scoped color overrides */
.pactum-local {
  --pactum-primary: #D4A017;
  --pactum-secondary: #B8860B;
  --pactum-accent: #F4C542;
  --pactum-neutral: #050505;
  --pactum-surface: #111111;
  --pactum-border: #3A2B08;
  --pactum-textBase: #FFFFFF;
  --pactum-textSoft: #BDBDBD;
  --pactum-danger: #EF4444;
  --pactum-yellow: #F59E0B;
}

.pactum-local .bg-neutral { background-color: var(--pactum-neutral) !important; }
.pactum-local .bg-surface { background-color: var(--pactum-surface) !important; }
.pactum-local .bg-border\/30 { background-color: rgba(58,43,8,0.3) !important; }
.pactum-local .bg-border\/50 { background-color: rgba(58,43,8,0.5) !important; }
.pactum-local .bg-primary\/10 { background-color: rgba(212,160,23,0.1) !important; }
.pactum-local .bg-primary\/20 { background-color: rgba(212,160,23,0.2) !important; }
.pactum-local .bg-primary\/5 { background-color: rgba(212,160,23,0.05) !important; }
.pactum-local .border-border { border-color: var(--pactum-border) !important; }
.pactum-local .border-border\/50 { border-color: rgba(58,43,8,0.5) !important; }
.pactum-local .text-primary { color: var(--pactum-primary) !important; }
.pactum-local .text-accent { color: var(--pactum-accent) !important; }
.pactum-local .text-textBase { color: var(--pactum-textBase) !important; }
.pactum-local .text-textSoft { color: var(--pactum-textSoft) !important; }
.pactum-local .text-neutral { color: var(--pactum-neutral) !important; }
.pactum-local .bg-danger { background-color: var(--pactum-danger) !important; }
.pactum-local .bg-yellow-500 { background-color: var(--pactum-yellow) !important; }
.pactum-local .text-white { color: var(--pactum-textBase) !important; }
.pactum-local .text-textSoft\/70 { color: rgba(189,189,189,0.7) !important; }
.pactum-local .text-textSoft\/60 { color: rgba(189,189,189,0.6) !important; }

/* Layout for side-by-side tables */
.tables-wrapper { align-items: flex-start; width: 100%; }

/* Featured product slots remain static and fit without horizontal scrolling. */
.featured-products-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
  width: 100%;
}
.featured-products-grid-right {
  height: 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(5, minmax(0, 1fr));
}
.featured-product-card.featured-product-card-right {
  background-color: #111111 !important;
  border: 1px solid rgba(212,160,23,0.28) !important;
  display: block;
}
.pactum-local .featured-product-card {
  border: 1px solid rgba(212,160,23,0.28) !important;
}

/* ==== Contenido interno compartido (izquierda y derecha) ==== */
.featured-product-content {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  height: 100%;
  padding: 0.25rem;
}
.featured-product-details {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  overflow: hidden;
  text-align: left;
}
.featured-product-details .featured-product-name {
  padding: 0;
  text-align: left;
}

/* ==== Fila superior izquierda: imagen 60% pegada al borde izquierdo ==== */
/* La tarjeta usa overflow-hidden + rounded-xl para recortar la imagen con las esquinas. */
.featured-product-card-left {
  padding: 0 !important;
}
.featured-product-card-left .featured-card-select {
  padding: 0;
}
.featured-product-card-left .featured-product-content {
  display: flex;
  align-items: stretch;
  gap: 0.3rem;
  width: 100%;
  height: auto;
  padding: 0;
}
.featured-product-card-left .featured-product-image {
  width: 60%;
  flex: 0 0 60%;
  height: auto;
  min-height: 56px;
  object-fit: contain;
  object-position: left center;
  background-color: transparent;
  border-radius: 0;
}
.featured-product-card-left .featured-product-details {
  padding: 0.15rem 0.35rem 0.15rem 0;
}

/* ==== Columna derecha: imagen 68% / texto 32% ==== */
.featured-product-card-right .featured-product-image {
  width: 68%;
  height: 100%;
  min-height: 56px;
  flex: 0 0 68%;
  background-color: transparent;
}

/* ==== Código destacado de mayor tamaño, con wrap a nueva línea ==== */
.featured-product-code {
  width: 100%;
  color: var(--pactum-primary);
  font-size: 1.56rem;
  line-height: 1.885rem;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: normal;
}

/* ==== Precio destacado de mayor tamaño y con wrap ==== */
.featured-product-details .featured-product-price {
  font-size: 1.95rem;
  line-height: 2.21rem;
}
.featured-product-price {
  color: var(--pactum-accent);
  font-size: 1.95rem;
  line-height: 2.21rem;
  font-weight: 700;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: normal;
}
.featured-product-card-left .featured-product-code {
  font-size: 1.248rem;
  line-height: 1.508rem;
}
.featured-product-card-left .featured-product-price,
.featured-product-card-left .featured-product-details .featured-product-price {
  font-size: 1.56rem;
  line-height: 1.768rem;
}

.featured-product-card {
  position: relative;
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.featured-card-select {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.featured-product-card-right .featured-card-select {
  display: block;
}
.featured-remove-button {
  position: absolute;
  top: 0.3rem;
  right: 0.3rem;
  z-index: 2;
  display: flex;
  width: 1.6rem;
  height: 1.6rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255,255,255,0.75);
  border-radius: 9999px;
  background-color: #dc2626;
  color: #fff;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1;
  opacity: 0;
  pointer-events: none;
  transition: opacity 150ms ease-in-out;
  cursor: pointer;
}
.featured-product-card:hover .featured-remove-button,
.featured-product-card:focus-within .featured-remove-button {
  opacity: 1;
  pointer-events: auto;
}
.featured-remove-button:disabled {
  cursor: wait;
}
.featured-product-image {
  width: 100%;
  height: 64px;
  object-fit: contain;
  background-color: rgba(58,43,8,0.2);
}
/* Nombre: tamaño original, sin elipsis, con salto de línea si no cabe */
.featured-product-name {
  display: block;
  width: 100%;
  padding: 0.15rem 0.25rem 0;
  color: var(--pactum-textBase);
  font-size: 0.85rem;
  line-height: 1.1rem;
  text-align: center;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: normal;
}

.tables-wrapper .left-table { flex: 1 1 0; min-width: 0; }
.tables-wrapper { display: flex; gap: 1rem; }
.tables-wrapper table { border-collapse: collapse; background: transparent; width: 100%; }
.tables-wrapper thead { display: block; }
.tables-wrapper thead tr { display: table; width: 100%; table-layout: fixed; }
.tables-wrapper tbody.chunk-body { display: block; max-height: calc((100vh - 260px) * 1.5); overflow-y: auto; }
.tables-wrapper tbody.chunk-body tr.row-item { display: table; width: 100%; table-layout: fixed; }
.tables-wrapper th, .tables-wrapper td { padding: 0.34rem 0.4rem; vertical-align: middle; }
.left-table .cell { box-sizing: border-box; }
.left-table .cell.nombre { width: 60%; }
.left-table .cell.cup { width: 20%; }
.left-table .cell.usd { width: 20%; }

.tables-wrapper thead th.nombre-col { width: 60% !important; text-align: left !important; }
.tables-wrapper thead th.cup-col,
.tables-wrapper thead th.usd-col { width: 20% !important; text-align: right !important; }

.tables-wrapper tbody.chunk-body tr.row-item { font-size: 0.9rem; line-height: 1.1; }
.tables-wrapper .cell .font-medium { font-size: 0.95rem; }
.tables-wrapper thead th { padding: 0.28rem 0.4rem; font-size: 0.9rem; }

.tables-wrapper tbody.chunk-body,
.pactum-local .custom-scrollbar,
.pactum-local__footer ~ .pactum-local .custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
.tables-wrapper tbody.chunk-body::-webkit-scrollbar,
.pactum-local .custom-scrollbar::-webkit-scrollbar,
.pactum-local__footer ~ .pactum-local .custom-scrollbar::-webkit-scrollbar {
  width: 8px;
  height: 8px;
  background: transparent;
}
.tables-wrapper tbody.chunk-body::-webkit-scrollbar-track,
.pactum-local .custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.tables-wrapper tbody.chunk-body::-webkit-scrollbar-thumb,
.pactum-local .custom-scrollbar::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 9999px;
  border: 2px solid transparent;
}
.tables-wrapper tbody.chunk-body:hover::-webkit-scrollbar-thumb,
.pactum-local .custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.04);
}
.tables-wrapper tbody.chunk-body:hover,
.pactum-local .custom-scrollbar:hover {
  scrollbar-color: rgba(255,255,255,0.04) transparent;
}

@media (max-width: 768px) {
  .pactum-local.min-h-screen {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .catalog-layout {
    flex: none;
    flex-direction: column;
    height: auto;
  }

  .catalog-products-panel,
  .catalog-featured-panel {
    width: 100%;
    height: auto;
    min-height: 0;
  }

  .catalog-products-panel {
    overflow: visible;
    border-right: 0;
    border-bottom: 1px solid var(--pactum-border);
  }

  .catalog-featured-panel {
    order: -1;
    overflow: visible;
  }

  .catalog-featured-panel .featured-products-grid-right {
    height: auto;
    grid-template-rows: none;
    grid-auto-rows: minmax(96px, auto);
  }

  .catalog-products-panel > div:first-child > section .featured-products-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .featured-product-card-right .featured-product-image {
    width: 45%;
    height: 76px;
    min-height: 0;
    flex-basis: 45%;
  }

  .featured-product-card-right .featured-product-content {
    min-height: 96px;
  }

  .featured-product-card-right .featured-product-code {
    font-size: 0.9rem;
    line-height: 1.15rem;
  }

  .featured-product-card-right .featured-product-price,
  .featured-product-card-right .featured-product-details .featured-product-price {
    font-size: 1.15rem;
    line-height: 1.35rem;
  }

  .featured-product-card-left .featured-product-code {
    font-size: 0.9rem;
    line-height: 1.1rem;
  }

  .featured-product-card-left .featured-product-price,
  .featured-product-card-left .featured-product-details .featured-product-price {
    font-size: 1.1rem;
    line-height: 1.3rem;
  }

  .tables-wrapper {
    flex-direction: column;
    gap: 0.5rem;
  }

  .tables-wrapper .left-table {
    width: 100%;
  }

  .tables-wrapper tbody.chunk-body {
    max-height: none;
    overflow-y: visible;
  }

  .tables-wrapper th,
  .tables-wrapper td {
    padding: 0.4rem 0.25rem;
  }

  .tables-wrapper thead th {
    font-size: 0.75rem;
  }

  .tables-wrapper tbody.chunk-body tr.row-item,
  .tables-wrapper .cell .font-medium {
    font-size: 0.8rem;
  }

  .featured-remove-button {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (max-width: 420px) {
  .catalog-products-panel,
  .catalog-featured-panel {
    padding: 0.5rem;
  }

  .catalog-products-panel > div:first-child {
    padding: 0.5rem;
  }
}
</style>