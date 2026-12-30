<template>
  <div v-if="isAdmin" class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
    <SeoMeta title="Restos de productos - Contract Manager" description="Consulta los restos de productos." canonical="/restos-productos" />
    <Navbar />

    <div v-if="errorBanner" class="fixed top-6 left-1/2 z-[9999] w-full max-w-md -translate-x-1/2 px-4 pointer-events-none">
      <MessageBanner :title="errorBanner.title" :description="errorBanner.description" :type="errorBanner.type" @close="errorBanner = null" class="pointer-events-auto" />
    </div>
    <main class="mx-auto mt-20 w-[95%] px-4 py-4 md:mt-0">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-bold text-slate-900">Restos de productos</h1>
        <button type="button" @click="newProduct" class="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          + Nuevo Producto
        </button>
      </div>

      <section class="mb-5 rounded-xl bg-white p-4 shadow-md">
        <div class="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label class="block text-sm font-medium text-gray-700">
            Código
            <input v-model="searchCodigo" type="text" placeholder="Buscar por código" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" @keyup.enter="searchProducts" />
          </label>
          <label class="block text-sm font-medium text-gray-700">
            Nombre
            <input v-model="searchNombre" type="text" placeholder="Buscar por nombre" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" @keyup.enter="searchProducts" />
          </label>
          <label class="block text-sm font-medium text-gray-700">
            Precio mínimo
            <input v-model="searchPrecioMin" type="number" placeholder="Precio mínimo" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" @keyup.enter="searchProducts" />
          </label>
          <label class="block text-sm font-medium text-gray-700">
            Precio máximo
            <input v-model="searchPrecioMax" type="number" placeholder="Precio máximo" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" @keyup.enter="searchProducts" />
          </label>
          <label class="block text-sm font-medium text-gray-700">
            Nota
            <input v-model="searchNota" type="text" placeholder="Buscar por nota" class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" @keyup.enter="searchProducts" />
          </label>
        </div>
        <div class="mt-4 flex justify-end">
          <button type="button" @click="searchProducts" :disabled="isLoading" class="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            Buscar
          </button>
        </div>
      </section>

      <div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>{{ totalProductos }} productos</span>
        <label class="flex items-center gap-2">
          Productos por página
          <select v-model.number="itemsPorPage" @change="changePageSize" class="rounded border border-gray-300 bg-white px-2 py-1">
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
        </label>
      </div>

      <div v-if="isLoading" class="rounded-xl bg-white p-10 text-center text-slate-600 shadow-md">
        Cargando productos...
      </div>
      <div v-else-if="productos.length === 0" class="rounded-xl bg-white p-10 text-center text-slate-500 shadow-md">
        No hay productos para mostrar.
      </div>
      <div v-else class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article v-for="producto in productos" :key="producto.id_producto" class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div class="divide-y divide-slate-100">
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Producto</span>
              <span class="text-right font-semibold text-slate-900">{{ producto.nombre || '—' }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-sm text-slate-600">Resto venta</span>
              <span class="font-medium text-slate-900">{{ formatQuantity(producto.resto_venta) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-sm text-slate-600">Resto salida</span>
              <span class="font-medium text-slate-900">{{ formatQuantity(producto.resto_salida) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-sm text-slate-600">Resto entrada</span>
              <span class="font-medium text-slate-900">{{ formatQuantity(producto.resto_entrada) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-sm text-slate-600">Código</span>
              <div class="flex items-center gap-3">
                <img :src="getProductImage(producto)" :alt="`Foto de ${producto.nombre || 'producto'}`" class="h-10 w-10 rounded-full border border-slate-200 bg-white object-cover" @error="onImageError" />
                <span class="font-medium text-slate-900">{{ producto.codigo || '—' }}</span>
              </div>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <span class="text-sm text-slate-600">Cantidad en existencia</span>
              <span class="font-semibold text-slate-900">{{ formatQuantity(producto.cantidadExistencia) }}</span>
            </div>
          </div>
        </article>
      </div>

      <div v-if="totalPages > 1" class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white px-4 py-3 shadow-sm">
        <span class="text-sm text-slate-600">Página {{ currentPage }} de {{ totalPages }}</span>
        <div class="flex gap-2">
          <button type="button" @click="changePage(currentPage - 1)" :disabled="currentPage <= 1 || isLoading" class="rounded border px-3 py-1.5 disabled:opacity-40">Anterior</button>
          <button type="button" @click="changePage(currentPage + 1)" :disabled="currentPage >= totalPages || isLoading" class="rounded border px-3 py-1.5 disabled:opacity-40">Siguiente</button>
        </div>
      </div>
    </main>

    <ProductoModal
      v-model="showProductModal"
      :producto="selectedProducto"
      :is-editing="false"
      :is-viewing="false"
      :is-loading="isSubmitting"
      @submit="submitProduct"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { navigateTo } from 'nuxt/app';
import { useRuntimeConfig } from '#app';
import SeoMeta from '@/components/SeoMeta.vue';
import Navbar from '@/components/Navbar.vue';
import ProductoModal from '@/components/ProductoModal.vue';
import MessageBanner from '@/components/MessageBanner.vue';

const config = useRuntimeConfig();
const isAdmin = ref(false);
const productos = ref([]);
const totalProductos = ref(0);
const itemsPorPage = ref(10);
const currentPage = ref(1);
const isLoading = ref(false);
const isSubmitting = ref(false);
const showProductModal = ref(false);
const selectedProducto = ref(null);
const errorBanner = ref(null);
const searchCodigo = ref('');
const searchNombre = ref('');
const searchPrecioMin = ref('');
const searchPrecioMax = ref('');
const searchNota = ref('');

const totalPages = computed(() => Math.max(1, Math.ceil(totalProductos.value / itemsPorPage.value)));

function isAdministrator() {
  try {
    const raw = localStorage.getItem('usuario');
    const usuario = raw ? JSON.parse(raw) : null;
    const role = usuario?.rol || usuario?.role || usuario?.perfil?.rol || usuario?.profile?.role || '';
    const normalizedRole = String(role).trim().toLowerCase();
    return normalizedRole === 'administrador' || normalizedRole === 'admin';
  } catch (error) {
    return false;
  }
}

function buildFilterBody() {
  const body = {
    codigo: searchCodigo.value,
    nombre: searchNombre.value,
    nota: searchNota.value
  };
  const precio = {};
  if (searchPrecioMin.value !== '') precio.min = Number(searchPrecioMin.value);
  if (searchPrecioMax.value !== '') precio.max = Number(searchPrecioMax.value);
  if (Object.keys(precio).length > 0) body.precio = precio;
  return body;
}

async function fetchProductos(page = currentPage.value) {
  isLoading.value = true;
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      await navigateTo('/login');
      return;
    }

    const response = await fetch(`${config.public.backendHost}/Producto/filterProductos/${page}/${itemsPorPage.value}`, {
      method: 'POST',
      headers: {
        Authorization: token,
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(buildFilterBody())
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      errorBanner.value = { title: 'Sesión expirada', description: 'Inicia sesión nuevamente.', type: 'warning' };
      await navigateTo('/');
      return;
    }
    if (response.status === 403) {
      errorBanner.value = { title: 'Acceso denegado', description: 'No tienes permisos para consultar los productos.', type: 'error' };
      return;
    }
    if (!response.ok) {
      throw new Error(`No se pudieron cargar los productos (HTTP ${response.status}).`);
    }

    const data = await response.json();
    productos.value = Array.isArray(data.data) ? data.data : [];
    totalProductos.value = Number(data.pagination?.total) || 0;
    currentPage.value = page;
  } catch (error) {
    productos.value = [];
    totalProductos.value = 0;
    errorBanner.value = { title: 'Error', description: error.message || 'No se pudieron cargar los productos.', type: 'error' };
  } finally {
    isLoading.value = false;
  }
}

function searchProducts() {
  fetchProductos(1);
}

function changePage(page) {
  if (page < 1 || page > totalPages.value) return;
  fetchProductos(page);
}

function changePageSize() {
  fetchProductos(1);
}

function formatQuantity(value) {
  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantity.toLocaleString('es-ES', { maximumFractionDigits: 2 }) : '0';
}

function getProductImage(producto) {
  const foto = producto?.foto || producto?.imagen || producto?.image;
  if (!foto) return '/image.png';
  if (typeof foto === 'string' && (foto.startsWith('http') || foto.startsWith('data:'))) return foto;
  return `${config.public.backendHost}${foto}`;
}

function onImageError(event) {
  event.target.src = '/image.png';
}

function newProduct() {
  selectedProducto.value = {};
  showProductModal.value = true;
}

async function submitProduct(producto) {
  isSubmitting.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${config.public.backendHost}/Producto/createProducto`, {
      method: 'POST',
      headers: {
        Authorization: token,
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(producto)
    });

    if (!response.ok) {
      let description = `No se pudo guardar el producto (HTTP ${response.status}).`;
      try {
        const data = await response.json();
        description = data.error || data.message || description;
      } catch (error) {
        // Keep the HTTP error message when the server does not return JSON.
      }
      errorBanner.value = { title: 'Error al guardar', description, type: 'error' };
      return;
    }

    showProductModal.value = false;
    errorBanner.value = {
      title: 'Producto creado',
      description: `${producto.nombre} se guardó correctamente.`,
      type: 'success'
    };
    await fetchProductos(currentPage.value);
  } catch (error) {
    errorBanner.value = { title: 'Error al guardar', description: error.message || 'No se pudo guardar el producto.', type: 'error' };
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(() => {
  if (!isAdministrator()) {
    navigateTo('/');
    return;
  }
  isAdmin.value = true;
  fetchProductos(1);
});
</script>
