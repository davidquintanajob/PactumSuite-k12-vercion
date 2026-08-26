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
    <div class="flex w-full flex-1 h-full">
      <!-- COLUMNA IZQUIERDA: Dos columnas (listas) que contienen todos los elementos -->
      <div ref="leftScrollRef" class="w-3/5 h-full bg-surface backdrop-blur-sm border-r border-border overflow-auto custom-scrollbar">
        <div class="p-4">
          <!-- SECCIÓN: Productos destacados (desde localStorage) -->
          <div
            v-if="productosDestacados.length > 0"
            ref="featuredScrollRef"
            class="featured-products-viewport"
          >
            <div class="featured-products-track">
              <div 
                v-for="prod in productosDestacados" 
                :key="prod.id_producto"
                class="featured-product-card bg-surface/50 rounded-xl p-2 cursor-pointer hover:bg-surface/80 transition flex flex-col items-start"
                @click="openModal(prod)"
              >
                <div class="relative w-full h-36 flex-shrink-0 bg-border/20 rounded-xl overflow-hidden">
                  <img 
                    :src="getImagenUrl(prod.foto)" 
                    :alt="prod.nombre" 
                    class="w-full h-full object-contain"
                    @error="handleImageError" 
                    loading="lazy"
                  />
                  <div v-if="prod.precio_usd" class="absolute bottom-2 right-2 bg-black/70 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Código {{ formatearPrecioUSD(prod.precio_usd) }}
                  </div>
                </div>
                <div class="mt-1 text-sm font-medium text-textBase text-left line-clamp-1 w-full">{{ prod.nombre }}</div>
                <div class="text-accent font-bold text-sm w-full text-left">
                  ${{ formatearPrecioCUP(prod.precio) }}
                </div>
              </div>
            </div>
          </div>

          <div v-if="isLoading" class="space-y-2">
            <div v-for="i in 10" :key="i" class="h-12 bg-border/50 rounded animate-pulse"></div>
          </div>
          <div v-else-if="productosFiltrados.length === 0" class="text-center py-20 text-textSoft">
            No hay productos disponibles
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

      <!-- COLUMNA DERECHA: Grid con imágenes (estilo compacto) -->
      <div ref="rightScrollRef" class="w-2/5 h-full overflow-y-auto p-4 custom-scrollbar pb-20 auto-scroll-container">
        <div v-if="isLoading" class="grid grid-cols-2 md:grid-cols-2 gap-4">
          <div v-for="i in 6" :key="i" class="bg-surface rounded-xl shadow-lg overflow-hidden animate-pulse">
            <div class="aspect-square bg-border/30"></div>
            <div class="p-2 space-y-1">
              <div class="h-4 bg-border/50 rounded w-3/4"></div>
              <div class="h-3 bg-border/50 rounded w-1/2"></div>
              <div class="h-5 bg-border/50 rounded w-full"></div>
            </div>
          </div>
        </div>
        <div v-else-if="productosFiltrados.length === 0" class="text-center py-20 text-textSoft">
          No hay productos disponibles
        </div>
        <div v-else class="grid grid-cols-2 md:grid-cols-2 gap-3">
          <div 
            v-for="producto in rightProducts" 
            :key="producto.id_producto"
            class="bg-surface rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border border-border cursor-pointer"
            @click="openModal(producto)"
          >
            <div class="relative aspect-square bg-border/30">
              <img 
                :src="getImagenUrl(producto.foto)" 
                :alt="producto.nombre"
                class="w-full h-full object-contain p-2"
                loading="lazy"
                decoding="async"
                @error="handleImageError"
              />
              <div v-if="producto.cantidadExistencia <= 0" class="absolute top-2 left-2 bg-danger text-neutral text-xs font-bold px-2 py-0.5 rounded-full shadow z-10">
                Agotado
              </div>
              <div v-if="producto.garantia_dias > 0" class="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full shadow z-10">
                Garantía: {{ producto.garantia_dias }} días
              </div>
            </div>
            <div class="p-2 flex flex-col flex-1">
              <h3 class="text-sm md:text-base font-bold text-accent line-clamp-2 break-words">
                {{ producto.nombre }}
              </h3>
              <p class="text-[10px] text-primary mb-0.5">{{ producto.unidadMedida }}</p>
              <div class="mt-auto pt-1">
                <div class="flex items-baseline gap-1 flex-wrap">
                  <span class="text-lg md:text-xl font-extrabold text-accent">
                    ${{ formatearPrecio(producto.precio) }}
                  </span>
                </div>
                <div v-if="producto.precio_usd" class="text-[10px] text-primary">
                  Código {{ formatearPrecioUSD(producto.precio_usd) }}
                </div>
                <div class="flex justify-between items-center mt-0.5">
                  <div v-if="producto.garantia_dias > 0" class="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                    {{ producto.garantia_dias }} días garantía
                  </div>
                </div>
              </div>
            </div>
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
                  {{ selectedProductoModal?.cantidadExistencia > 0 ? `Disponible (${selectedProductoModal.cantidadExistencia})` : 'Agotado' }}
                </span>
                <span v-if="selectedProductoModal?.garantia_dias > 0" class="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400">
                  Garantía: {{ selectedProductoModal.garantia_dias }} días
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
          Garantía: {{ previewProducto.garantia_dias }} días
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
const rightScrollRef = ref(null);
const featuredScrollRef = ref(null);

// Estado del modal
const showModal = ref(false);
const selectedProductoModal = ref(null);
let autoCloseTimeout = null;

// Estado del lightbox
const previewImage = ref(null);
const previewProducto = ref(null);
let previewCloseTimeout = null;
let featuredScrollFrame = null;
let featuredScrollDirection = 1;

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="%239ca3af"%3E%3Cpath stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /%3E%3C/svg%3E';

const productosFiltrados = computed(() => {
  return productos.value.slice().sort((a, b) => {
    if (!a || !b) return 0;
    return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' });
  });
});

const productosDestacados = computed(() => {
  try {
    const raw = localStorage.getItem('productos_destacados');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const ids = parsed.map(p => Number(p.id_producto || p)).filter(id => id > 0);
    return productosFiltrados.value.filter(p => ids.includes(Number(p.id_producto)));
  } catch (e) {
    console.warn('Error al leer productos destacados:', e);
    return [];
  }
});

const leftCols = computed(() => {
  const arr = productosFiltrados.value || [];
  const n = arr.length;
  if (n === 0) return [[], []];
  const half = Math.ceil(n / 2);
  return [arr.slice(0, half), arr.slice(half)];
});

const rightProducts = computed(() => {
  return productosFiltrados.value.filter(p => p && p.foto);
});

const getImagenUrl = (fotoPath) => {
  if (!fotoPath) return PLACEHOLDER_IMG;
  if (fotoPath.startsWith('http')) return fotoPath;
  const baseUrl = config.public.backendHost;
  return `${baseUrl}${fotoPath}`;
};

const formatearNumero = (value, decimales = 2, locale = 'es-ES') => {
  if (value === undefined || value === null) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(num);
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

// Auto-scroll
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
      if (rightScrollRef.value && rightProducts.value.length > 0) {
        try {
          startAutoScroll(rightScrollRef.value, 'right');
        } catch (e) {
          console.error('Error iniciando auto-scroll derecha:', e);
        }
      }
    }, 400);
  });
};

const stopFeaturedAutoScroll = () => {
  if (featuredScrollFrame) {
    cancelAnimationFrame(featuredScrollFrame);
    featuredScrollFrame = null;
  }
};

const initFeaturedAutoScroll = () => {
  stopFeaturedAutoScroll();
  if (productosDestacados.value.length <= 5) return;

  nextTick(() => {
    const container = featuredScrollRef.value;
    if (!container) return;

    featuredScrollDirection = 1;
    const scroll = () => {
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll <= 0) {
        featuredScrollFrame = requestAnimationFrame(scroll);
        return;
      }

      const nextScrollLeft = container.scrollLeft + featuredScrollDirection;
      if (nextScrollLeft >= maxScroll) {
        container.scrollLeft = maxScroll;
        featuredScrollDirection = -1;
      } else if (nextScrollLeft <= 0) {
        container.scrollLeft = 0;
        featuredScrollDirection = 1;
      } else {
        container.scrollLeft = nextScrollLeft;
      }
      featuredScrollFrame = requestAnimationFrame(scroll);
    };

    featuredScrollFrame = requestAnimationFrame(scroll);
  });
};

const fetchProductos = async () => {
  isLoading.value = true;
  errorBanner.value = null;

  const token = localStorage.getItem('token');
  if (!token) {
    errorBanner.value = {
      title: 'Sin sesión activa',
      description: 'Inicia sesión para ver el catálogo de productos.',
      type: 'warning',
    };
    isLoading.value = false;
    initAutoScroll();
    return;
  }

  try {
    const response = await fetch(`${config.public.backendHost}/Producto`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Accept': 'application/json',
      },
    });

    if (response.status === 401) {
      errorBanner.value = {
        title: 'Sesión expirada',
        description: 'Inicia sesión nuevamente.',
        type: 'warning'
      };
      isLoading.value = false;
      initAutoScroll();
      return;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const productosRaw = Array.isArray(data) ? data : (Array.isArray(data.data) ? data.data : []);
    productos.value = productosRaw.filter(p => Number(p.cantidadExistencia || 0) > 0);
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
    initFeaturedAutoScroll();
  }
};

onMounted(() => {
  fetchProductos();
});

onBeforeUnmount(() => {
  stopAutoScroll();
  stopFeaturedAutoScroll();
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

@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }
  .w-2\/5, .w-3\/5 {
    width: 100%;
    height: 50%;
  }
  table {
    display: block;
    overflow-x: auto;
    white-space: nowrap;
  }
  .featured-product-card {
    flex: 0 0 140px !important;
    min-width: 140px;
  }
  /* La altura fija en móvil ya no es necesaria */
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

/* ============================================ */
/* ESTILOS PARA PRODUCTOS DESTACADOS (CORREGIDOS) */
/* ============================================ */
.featured-products-viewport {
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
  scroll-behavior: auto !important;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 0;
  height: auto;
  /* Ocultar barra de scroll en navegadores modernos */
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.featured-products-viewport::-webkit-scrollbar {
  display: none; /* ocultar barra en Chrome/Safari */
}

.featured-products-track {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.75rem;
  width: max-content;
  align-items: stretch;
  /* height eliminado para que se ajuste al contenido */
}

.featured-product-card {
  flex: 0 0 160px;
  min-width: 160px;
  max-width: 160px;
  /* height eliminado para que se ajuste al contenido */
  display: flex;
  flex-direction: column;
}
@media (max-width: 640px) {
  .featured-product-card {
    flex: 0 0 140px;
    min-width: 140px;
    max-width: 140px;
  }
}

.featured-product-card .relative {
  height: 120px;
  flex-shrink: 0;
  border-radius: 0.75rem;
  overflow: hidden;
  background-color: rgba(58,43,8,0.2);
}
.featured-product-card img {
  width: 100%;
  height: 100%;
  object-fit: contain;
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
</style>