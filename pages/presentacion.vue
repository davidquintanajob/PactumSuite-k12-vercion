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
      <div ref="leftScrollRef" class="w-3/5 h-full bg-surface backdrop-blur-sm border-r border-border overflow-auto custom-scrollbar pb-20">
        <div class="p-4">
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
                  <th class="py-3 px-2 font-semibold text-primary cup-col">Precio (C/U)</th>
                  <th class="py-3 px-2 font-semibold text-primary usd-col">Código</th>
                </tr>
              </thead>
              <tbody class="chunk-body">
                <tr v-for="producto in col" :key="producto.id_producto" class="row-item border-b border-border/50 hover:bg-primary/5 transition-colors">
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

      <!-- COLUMNA DERECHA: Grid con imágenes (sin cambios) -->
      <div ref="rightScrollRef" class="w-2/5 h-full overflow-y-auto p-4 custom-scrollbar pb-20">
        <div v-if="isLoading" class="grid grid-cols-2 md:grid-cols-2 gap-4">
          <div v-for="i in 6" :key="i" class="bg-surface rounded-xl shadow-lg overflow-hidden animate-pulse">
            <div class="aspect-square bg-border/30"></div>
            <div class="p-3 space-y-2">
              <div class="h-5 bg-border/50 rounded w-3/4"></div>
              <div class="h-4 bg-border/50 rounded w-1/2"></div>
              <div class="h-6 bg-border/50 rounded w-full"></div>
            </div>
          </div>
        </div>
        <div v-else-if="productosFiltrados.length === 0" class="text-center py-20 text-textSoft">
          No hay productos disponibles
        </div>
        <div v-else class="grid grid-cols-2 md:grid-cols-2 gap-4">
          <div 
            v-for="producto in rightProducts" 
            :key="producto.id_producto"
            class="bg-surface rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border border-border"
          >
            <!-- Imagen con fallback visual -->
            <div class="relative aspect-square bg-border/30">
              <img 
                :src="getImagenUrl(producto.foto)" 
                :alt="producto.nombre"
                class="w-full h-full object-contain p-2"
                loading="lazy"
                decoding="async"
                @error="handleImageError"
              />
              <!-- Badges de stock y garantía (igual que antes) -->
              <div v-if="producto.cantidadExistencia <= 0" class="absolute top-2 left-2 bg-danger text-neutral text-xs font-bold px-2 py-0.5 rounded-full shadow z-10">
                Agotado
              </div>
              <div v-else-if="producto.cantidadExistencia < 5" class="absolute top-2 left-2 bg-yellow-500 text-neutral text-xs font-bold px-2 py-0.5 rounded-full shadow z-10">
                ¡Últimas!
              </div>
              <div v-if="producto.garantia_dias > 0" class="absolute top-2 right-2 bg-primary text-neutral text-xs font-bold px-2 py-0.5 rounded-full shadow z-10">
                {{ producto.garantia_dias }}d
              </div>
            </div>
            <div class="p-3 flex flex-col flex-1">
              <h3 class="text-base md:text-lg font-bold text-accent line-clamp-2 break-words">
                {{ producto.nombre }}
              </h3>
              <p class="text-xs text-primary mb-1">{{ producto.unidadMedida }}</p>
              <div class="mt-auto pt-2">
                <div class="flex items-baseline gap-2 flex-wrap">
                  <span class="text-xl md:text-2xl font-extrabold text-accent">
                    ${{ formatearPrecio(producto.precio) }}
                  </span>
                  <span v-if="producto.precio_inspectores_cup && producto.precio_inspectores_cup > producto.precio" class="text-xs text-textSoft line-through opacity-60">
                    ${{ formatearPrecio(producto.precio_inspectores_cup) }}
                  </span>
                </div>
                <div v-if="producto.precio_usd" class="text-xs text-primary">
                  USD {{ producto.precio_usd.toFixed(2) }}
                </div>
                <div class="flex justify-between items-center mt-1">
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

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="%239ca3af"%3E%3Cpath stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /%3E%3C/svg%3E';

const productosFiltrados = computed(() => {
  return productos.value.slice().sort((a, b) => {
    if (!a || !b) return 0;
    return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' });
  });
});

// Left columns: always two columns. Distribution rules:
// - if N <= 30: col1 = first N, col2 = []
// - if 30 < N <= 60: col1 = first 30, col2 = next (up to 30)
// - if N > 60: split into two roughly equal halves
const leftCols = computed(() => {
  const arr = productosFiltrados.value || [];
  const n = arr.length;
  if (n === 0) return [[], []];
  if (n <= 30) return [arr.slice(0, n), []];
  if (n <= 60) return [arr.slice(0, 30), arr.slice(30, 60)];
  const half = Math.ceil(n / 2);
  return [arr.slice(0, half), arr.slice(half)];
});

const getImagenUrl = (fotoPath) => {
  if (!fotoPath) return PLACEHOLDER_IMG;
  if (fotoPath.startsWith('http')) return fotoPath;
  const baseUrl = config.public.backendHost;
  return `${baseUrl}${fotoPath}`;
};

const formatearPrecio = (value) => {
  if (value === undefined || value === null) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  return num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// CUP: round to 0 decimals for table
const formatearPrecioCUP = (value) => {
  if (value === undefined || value === null) return '0';
  const num = Number(value);
  if (isNaN(num)) return '0';
  return num.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

// USD: show without $ and with 2 decimals, monospace font in template
const formatearPrecioUSD = (value) => {
  if (value === undefined || value === null) return '0.00';
  const num = Number(value);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const handleImageError = (event) => {
  event.target.src = PLACEHOLDER_IMG;
  event.target.onerror = null;
};

// Scroll automático bidireccional
let scrollIntervals = {};
let scrollDirections = {};

const startAutoScroll = (containerRefOrElement, side) => {
  // Accept either a ref (with .value) or a DOM element
  const container = containerRefOrElement && containerRefOrElement.value ? containerRefOrElement.value : containerRefOrElement;
  if (!container) return;
  const step = 0.8;
  if (!scrollDirections[side]) scrollDirections[side] = 1;

  const scroll = () => {
    if (!container) return;
    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 0) return;

    let newScrollTop = container.scrollTop + (step * scrollDirections[side]);
    if (newScrollTop >= maxScroll) {
      newScrollTop = maxScroll - 1;
      scrollDirections[side] = -1;
    } else if (newScrollTop <= 0) {
      newScrollTop = 1;
      scrollDirections[side] = 1;
    }

    try {
      container.scrollTo({ top: newScrollTop, behavior: 'smooth' });
    } catch (e) {
      container.scrollTop = newScrollTop;
    }
  };

  // Clear existing interval for this side if present
  if (scrollIntervals[side]) clearInterval(scrollIntervals[side]);
  scrollIntervals[side] = setInterval(scroll, 30);
};

const stopAutoScroll = (side = null) => {
  if (side) {
    if (scrollIntervals[side]) {
      clearInterval(scrollIntervals[side]);
      delete scrollIntervals[side];
      delete scrollDirections[side];
    }
  } else {
    Object.keys(scrollIntervals).forEach(s => {
      clearInterval(scrollIntervals[s]);
      delete scrollIntervals[s];
      delete scrollDirections[s];
    });
  }
};

const initAutoScroll = () => {
  stopAutoScroll();
  nextTick(() => {
    setTimeout(() => {
      // Start auto-scroll on each table body inside the left container (if overflowing)
      if (leftScrollRef.value && productosFiltrados.value.length > 0) {
        const bodies = leftScrollRef.value.querySelectorAll('tbody.chunk-body');
        bodies.forEach((b, i) => {
          if (b && b.scrollHeight > b.clientHeight) {
            startAutoScroll(b, `left-table-${i}`);
          }
        });
      }
      // Right container continues to auto-scroll as a whole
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

// Right side: only products that have an image path
const rightProducts = computed(() => {
  return productosFiltrados.value.filter(p => p && p.foto);
});

// Carga de productos
const fetchProductos = async () => {
  isLoading.value = true;
  errorBanner.value = null;

  const token = localStorage.getItem('token');
  if (!token) {
    errorBanner.value = {
      title: 'Sin sesión activa',
      description: 'Mostrando catálogo de demostración.',
      type: 'warning',
    };
    cargarMockData();
    isLoading.value = false;
    initAutoScroll();
    return;
  }

  try {
    const response = await fetch(`${config.public.backendHost}/Producto/filterProductos/1/2000`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (response.status === 401) {
      errorBanner.value = { title: 'Sesión expirada', description: 'Inicia sesión nuevamente.', type: 'warning' };
      cargarMockData();
      return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    productos.value = Array.isArray(data.data) ? data.data : [];
  } catch (error) {
    console.error(error);
    errorBanner.value = { title: 'Error de conexión', description: 'Mostrando datos de ejemplo.', type: 'error' };
    cargarMockData();
  } finally {
    isLoading.value = false;
    initAutoScroll();
  }
};

const cargarMockData = () => {
  if (productos.value.length === 0) {
    productos.value = [
      { id_producto: 8, codigo: "A018", nombre: "Batería 12V 100ah", unidadMedida: "Unidad", precio: 530, precio_usd: 1, precio_inspectores_cup: 135000, foto: "/fotoProducto/8.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 0, garantia_dias: 0 },
      { id_producto: 9, codigo: "A019", nombre: "Batería 12V 314ah", unidadMedida: "Unidad", precio: 374816, precio_usd: 707.2, precio_inspectores_cup: 335000, foto: "/fotoProducto/9.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 2, garantia_dias: 6 },
      { id_producto: 37, codigo: "A050", nombre: "Batería 24V 100ah", unidadMedida: "Unidad", precio: 330720, precio_usd: 624, precio_inspectores_cup: 0, foto: "/fotoProducto/37.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 0, garantia_dias: 0 },
      { id_producto: 2, codigo: "A059", nombre: "Batidora UNIZUKI", unidadMedida: "Unidad", precio: 17638, precio_usd: 33.28, precio_inspectores_cup: 15000, foto: "/fotoProducto/2.webp", tipoProducto: "Electrodomésticos", cantidadExistencia: 1, garantia_dias: 0 },
      { id_producto: 10, codigo: "A016", nombre: "Breaker bateria", unidadMedida: "Unidad", precio: 8268, precio_usd: 15.6, precio_inspectores_cup: 7000, foto: "/fotoProducto/10.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 5, garantia_dias: 0 },
      { id_producto: 6, codigo: "A012", nombre: "Cable 30 cm", unidadMedida: "Unidad", precio: 5512, precio_usd: 10.4, precio_inspectores_cup: 5000, foto: "/fotoProducto/6.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 20.7, garantia_dias: 0 },
      { id_producto: 7, codigo: "A013", nombre: "Cable 70 cm", unidadMedida: "Unidad", precio: 8268, precio_usd: 15.6, precio_inspectores_cup: 7000, foto: "/fotoProducto/7.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 15, garantia_dias: 0 },
      { id_producto: 11, codigo: "A015", nombre: "Cable PV", unidadMedida: "Metro", precio: 1654, precio_usd: 3.12, precio_inspectores_cup: 1400, foto: "/fotoProducto/11.webp", tipoProducto: "Accesorios ELÉCTRICOS", cantidadExistencia: 38, garantia_dias: 0 },
      { id_producto: 14, codigo: "A028", nombre: "Café TESTA", unidadMedida: "Paquete", precio: 1696, precio_usd: 3.2, precio_inspectores_cup: 1585, foto: "/fotoProducto/14.webp", tipoProducto: "Otros", cantidadExistencia: 5270, garantia_dias: 0 },
      { id_producto: 12, codigo: "A035", nombre: "Cafetera electric 3 TAZAS", unidadMedida: "Unidad", precio: 16536, precio_usd: 31.2, precio_inspectores_cup: 13500, foto: "/fotoProducto/12.webp", tipoProducto: "Electrodomésticos", cantidadExistencia: 2, garantia_dias: 0 }
    ];
    // Añadir muchos más elementos sin imágenes (hasta 120 en total) para probar columnas
    const existingMaxId = productos.value.reduce((m, p) => Math.max(m, p.id_producto || 0), 0);
    const targetTotal = 120;
    for (let i = existingMaxId + 1; i <= targetTotal; i++) {
      productos.value.push({
        id_producto: i,
        codigo: `X${i}`,
        nombre: `Producto Ejemplo ${i}`,
        unidadMedida: 'Unidad',
        precio: Math.round(Math.random() * 200000) / 1,
        precio_usd: Number((Math.random() * 1000).toFixed(2)),
        precio_inspectores_cup: 0,
        foto: null,
        tipoProducto: 'Varios',
        cantidadExistencia: Math.floor(Math.random() * 100),
        garantia_dias: 0,
      });
    }
  }
};

onMounted(() => {
  fetchProductos();
});

onBeforeUnmount(() => {
  stopAutoScroll();
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.min-h-screen {
  height: 100vh;
  overflow: hidden;
}

.overflow-y-auto {
  scroll-behavior: smooth;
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

/* Responsive: en móviles, columnas apiladas */
@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }
  .w-2\/5, .w-3\/5 {
    width: 100%;
    height: 50%;
  }
  /* Ajuste de tabla para móvil: horizontal scroll si es necesario */
  table {
    display: block;
    overflow-x: auto;
    white-space: nowrap;
  }
}

/* Scoped color overrides to make this component independent from global Tailwind config */
.pactum-local {
  /* local palette (match project's intended colors) */
  --pactum-primary: #D4A017;
  --pactum-secondary: #B8860B;
  --pactum-accent: #F4C542;
  --pactum-neutral: #050505;
  --pactum-surface: #111111;
  --pactum-border: #3A2B08;
  --pactum-textBase: #FFFFFF;
  --pactum-textSoft: #BDBDBD;
  --pactum-danger: #EF4444;
  --pactum-yellow: #F59E0B; /* close to yellow-500 */
}

/* Map common utility classes used in this file to the local palette */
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

/* Header visual styles */
.pactum-local__header { background-color: var(--pactum-surface) !important; border-bottom-color: var(--pactum-border) !important; }

/* Footer visual styles */
.pactum-local__footer { background-color: var(--pactum-surface) !important; border-top: 1px solid var(--pactum-border) !important; }

/* WhatsApp icon with golden color filter */
.pactum-local__whatsapp-icon {
  width: 2.5rem;
  height: 2.5rem;
  filter: invert(56%) sepia(92%) saturate(430%) hue-rotate(10deg) brightness(1.1);
  opacity: 0.95;
}
.pactum-local__whatsapp-icon.object-contain {
  width: 2.5rem !important;
  height: 2.5rem !important;
}

/* Layout for side-by-side tables */
.tables-wrapper { align-items: flex-start; width: 100%; }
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

/* Header column widths & alignment to match data cells */
.tables-wrapper thead th.nombre-col { width: 60% !important; text-align: left !important; }
.tables-wrapper thead th.cup-col,
.tables-wrapper thead th.usd-col { width: 20% !important; text-align: right !important; }

/* Reduce row height: smaller font and tighter spacing */
.tables-wrapper tbody.chunk-body tr.row-item { font-size: 0.9rem; line-height: 1.1; }
.tables-wrapper .cell .font-medium { font-size: 0.95rem; }
.tables-wrapper thead th { padding: 0.28rem 0.4rem; font-size: 0.9rem; }

/* Make scrollbars visually hidden / match background, but still usable. */
.tables-wrapper tbody.chunk-body,
.pactum-local .custom-scrollbar,
.pactum-local__footer ~ .pactum-local .custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}

/* Webkit (Chrome, Edge, Safari) */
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

/* show a subtle thumb on hover for discoverability */
.tables-wrapper tbody.chunk-body:hover::-webkit-scrollbar-thumb,
.pactum-local .custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.04);
}

/* For Firefox: show subtle thumb on hover */
.tables-wrapper tbody.chunk-body:hover,
.pactum-local .custom-scrollbar:hover {
  scrollbar-color: rgba(255,255,255,0.04) transparent;
}


</style>