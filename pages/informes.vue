<template>
  <div class="min-h-screen bg-gradient-to-br via-secondary/40 from-accent/30 to-neutral">
    <SeoMeta
      title="Informes - Pactum"
      description="Panel de Informes en Pactum"
      canonical="/informes"
    />
    <Navbar />

    <div class="w-[95%] mx-auto px-4 py-6 mt-20 md:mt-6">
      <div class="bg-white rounded-lg shadow-md p-4">
        <h2 class="text-2xl font-bold mb-4">Informes</h2>

        <!-- Panel superior con botones -->
        <div class="flex flex-col md:flex-row md:items-center md:gap-6 gap-4">
          <!-- Botón A -->
          <div class="relative">
            <button @click="selectInforme('A')" :class="['px-6 py-3 rounded-lg transition relative', selectedInforme === 'A' ? 'bg-primary text-neutral hover:bg-primary/90' : 'bg-white text-gray-700 border']">
              Resumen General de Inventario y Ventas USD
            </button>
            <button @click="toggleInfoA" class="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs shadow" aria-label="info informe A">!</button>
            <div v-if="showInfoA" class="absolute top-10 right-0 bg-white text-sm text-gray-700 p-2 rounded shadow w-56 z-20">
              Muestra gráficamente el resumen de costos de compra, valor del inventario y ventas en USD y resumiéndolo todo en la ganancia hasta el momento.
            </div>
          </div>
          <!-- Botón C -->
          <div class="relative">
            <button @click="selectInforme('C')" :class="['px-6 py-3 rounded-lg transition relative', selectedInforme === 'C' ? 'bg-primary text-neutral hover:bg-primary/90' : 'bg-white text-gray-700 border']">
              Resumen General de Inventario y Ventas CUP
            </button>
            <button @click="toggleInfoC" class="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs shadow" aria-label="info informe C">!</button>
            <div v-if="showInfoC" class="absolute top-10 right-0 bg-white text-sm text-gray-700 p-2 rounded shadow w-56 z-20">
              Muestra gráficamente el resumen de costos de compra, valor del inventario y ventas en CUP y resumiéndolo todo en la ganancia hasta el momento.
            </div>
          </div>
          <!-- Botón B -->
          <div class="relative">
            <button @click="selectInforme('B')" :class="['px-6 py-3 rounded-lg transition relative', selectedInforme === 'B' ? 'bg-primary text-neutral hover:bg-primary/90' : 'bg-white text-gray-700 border']">
              Resumen de Ventas CUP en un Rango de Fecha
            </button>
            <button @click="toggleInfoB" class="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs shadow" aria-label="info informe B">!</button>
            <div v-if="showInfoB" class="absolute top-10 right-0 bg-white text-sm text-gray-700 p-2 rounded shadow w-56 z-20">
              Muestra las ventas en un rango de fecha en CUP y los productos que más ganancia en CUP han generado en ese rango de fecha.
            </div>
          </div>
        </div>
      </div>

      <!-- Área del informe -->
      <div class="mt-6 bg-white rounded-lg shadow-md p-6 min-h-[80vh] flex flex-col">
        <h3 class="text-xl font-semibold mb-2">Vista de Informe</h3>
        <div class="flex-1 border-2 border-dashed border-gray-200 rounded p-4 overflow-auto">
          <!-- Informe A -->
          <div v-if="selectedInforme === 'A'" class="w-full h-full">
            <InformeResumenInventarioVentasUsd />
          </div>

          <!-- Informe B -->
          <div
            v-else-if="selectedInforme === 'B'"
            class="w-full flex flex-col items-center justify-start p-4 gap-4"
          >
            <h4 class="text-lg font-medium">Informe B — Rango de fechas y producto</h4>
            <div class="w-full max-w-xl flex flex-col sm:flex-row gap-3 items-stretch flex-wrap">
              <label class="flex-1 min-w-[150px]">
                <div class="text-sm text-gray-600 mb-1">Fecha inicio</div>
                <input type="date" v-model="fechaInicio" class="w-full px-3 py-2 border rounded" />
              </label>
              <label class="flex-1 min-w-[150px]">
                <div class="text-sm text-gray-600 mb-1">Fecha fin</div>
                <input type="date" v-model="fechaFin" class="w-full px-3 py-2 border rounded" />
              </label>
              <!-- Intercambiados: código primero, luego nombre -->
              <label class="flex-1 min-w-[150px]">
                <div class="text-sm text-gray-600 mb-1">Código producto</div>
                <input type="text" v-model="filtroCodigoProducto" placeholder="Ej: A001" class="w-full px-3 py-2 border rounded" />
              </label>
              <label class="flex-1 min-w-[150px]">
                <div class="text-sm text-gray-600 mb-1">Nombre producto</div>
                <input type="text" v-model="filtroNombreProducto" placeholder="Ej: Cerveza" class="w-full px-3 py-2 border rounded" />
              </label>
              <div class="flex items-end">
                <button @click="applyInformeB" class="px-4 py-2 bg-primary text-neutral rounded">Generar</button>
              </div>
            </div>

            <!-- Estado de carga/error -->
            <div v-if="isLoadingInformeB" class="text-center py-6">Generando informe...</div>
            <div v-else-if="informeBError" class="text-center text-sm text-red-600">Error: {{ informeBError }}</div>
            <div v-else-if="informeBData.length === 0" class="text-center text-sm text-gray-600">No hay ventas en el rango seleccionado.</div>

            <!-- Gráficos y resumen -->
            <div v-else class="w-full">
              <!-- Leyenda del gráfico de líneas -->
              <div class="flex justify-center gap-6 mb-4 text-sm">
                <div class="flex items-center gap-1"><span class="inline-block w-3 h-3 bg-green-500 rounded"></span> Total Ventas</div>
                <div class="flex items-center gap-1"><span class="inline-block w-3 h-3 bg-blue-500 rounded"></span> Transferencias</div>
                <div class="flex items-center gap-1"><span class="inline-block w-3 h-3 bg-red-500 rounded"></span> Costo</div>
              </div>

              <!-- Contenedor ECharts (líneas) -->
              <div ref="chartContainer" class="w-full h-64 bg-gray-50 border rounded"></div>

              <!-- Nuevo gráfico de pastel con mejoras -->
              <div class="mt-8">
                <h5 class="text-md font-semibold mb-4 text-center">Top 5 productos por ganancia (valor y %)</h5>
                <div ref="pieChartContainer" class="w-full h-80 bg-gray-50 border rounded"></div>
              </div>

              <!-- Resumen de totales -->
              <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-gray-50 p-4 rounded border">
                  <h5 class="font-semibold mb-2">Totales en el período</h5>
                  <div class="space-y-1">
                    <div><span class="inline-block w-3 h-3 bg-green-500 rounded mr-2"></span> Total Ventas: <span class="font-mono">{{ formatNumber(totalGeneralVentas) }} CUP</span></div>
                    <div><span class="inline-block w-3 h-3 bg-blue-500 rounded mr-2"></span> Total Transferencias: <span class="font-mono">{{ formatNumber(totalGeneralTransferencia) }} CUP</span></div>
                    <div><span class="inline-block w-3 h-3 bg-red-500 rounded mr-2"></span> Total Costo: <span class="font-mono">{{ formatNumber(totalGeneralCosto) }} CUP</span></div>
                  </div>
                </div>
                <div class="bg-gray-50 p-4 rounded border">
                  <h5 class="font-semibold mb-2">Ganancia bruta</h5>
                  <div class="text-2xl font-bold" :class="ganancia >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ formatNumber(ganancia) }} CUP
                  </div>
                  <div class="text-sm text-gray-500">(Ventas - Costo)</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Informe C -->
          <div v-else-if="selectedInforme === 'C'" class="w-full h-full">
            <InformeResumenInventarioVentasCup />
          </div>

          <!-- Sin selección -->
          <div
            v-else
            class="w-full h-full flex items-center justify-center text-gray-400 text-sm"
          >
            Selecciona un informe para visualizarlo.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue';
import Navbar from '@/components/Navbar.vue';
import SeoMeta from '@/components/SeoMeta.vue';
import InformeResumenInventarioVentasUsd from '@/components/informes/InformeResumenInventarioVentasUsd.vue';
import InformeResumenInventarioVentasCup from '@/components/informes/InformeResumenInventarioVentasCup.vue';
import { useRuntimeConfig } from '#imports';
import { navigateTo } from 'nuxt/app';
import * as echarts from 'echarts';

// Funcion para dar formato a los numeros
function formatNumber(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return '0.00000';
  const rounded = (numericValue / 10).toFixed(5);
  const [integerPart, decimalPart] = rounded.split('.');
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formattedInteger}.${decimalPart}`;
}

const config = useRuntimeConfig();

// Estados para los botones de información
const showInfoA = ref(false);
const showInfoB = ref(false);
const showInfoC = ref(false);

function toggleInfoA(e) {
  e.stopPropagation();
  showInfoA.value = !showInfoA.value;
  if (showInfoA.value) { showInfoB.value = false; showInfoC.value = false; }
}
function toggleInfoB(e) {
  e.stopPropagation();
  showInfoB.value = !showInfoB.value;
  if (showInfoB.value) { showInfoA.value = false; showInfoC.value = false; }
}
function toggleInfoC(e) {
  e.stopPropagation();
  showInfoC.value = !showInfoC.value;
  if (showInfoC.value) { showInfoA.value = false; showInfoB.value = false; }
}

// Selección de informe
const selectedInforme = ref(null);

function selectInforme(id) {
  if (id === selectedInforme.value) return;
  selectedInforme.value = id;
  if (id === 'B') {
    applyInformeB();
  }
}

// Estado para informe B
const fechaInicio = ref('');
const fechaFin = ref('');
const filtroNombreProducto = ref('');
const filtroCodigoProducto = ref('');
const isLoadingInformeB = ref(false);
const informeBData = ref([]); // datos agrupados por día
const ventasRaw = ref([]);    // datos originales de la API (para el pastel)
const informeBError = ref(null);

// Referencias a los contenedores de gráficos
const chartContainer = ref(null);
const pieChartContainer = ref(null);
let lineChart = null;
let pieChart = null;

// Formato de fecha para input
function formatDateISO(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function setPrevMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  fechaInicio.value = formatDateISO(start);
  fechaFin.value = formatDateISO(end);
}

// Llamada a la API y procesamiento
async function applyInformeB() {
  informeBError.value = null;
  informeBData.value = [];
  ventasRaw.value = [];
  isLoadingInformeB.value = true;

  try {
    const minIso = new Date(fechaInicio.value + 'T00:00:00').toISOString();
    const maxIso = new Date(fechaFin.value + 'T23:59:59').toISOString();
    const token = localStorage.getItem('token');

    const body = {
      fecha_hora_min: minIso,
      fecha_hora_max: maxIso,
    };
    if (filtroNombreProducto.value.trim()) {
      body.nombre_producto = filtroNombreProducto.value.trim();
    }
    if (filtroCodigoProducto.value.trim()) {
      body.codigo_producto = filtroCodigoProducto.value.trim();
    }

    const resp = await fetch(`${config.public.backendHost}/Venta/filter/1/999999999`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: token,
      },
      body: JSON.stringify(body),
    });

    if (resp.status === 401) {
      localStorage.removeItem('token');
      navigateTo('/login');
      return;
    }
    if (!resp.ok) {
      const t = await resp.text();
      throw new Error(t || `HTTP ${resp.status}`);
    }

    const result = await resp.json();
    const ventas = result.data || [];
    ventasRaw.value = ventas; // guardamos originales

    // Agrupar por día para el gráfico de líneas
    const grouped = {};

    for (const v of ventas) {
      const dt = v.fecha_hora ? new Date(v.fecha_hora) : v.createdAt ? new Date(v.createdAt) : null;
      if (!dt) continue;
      const day = dt.toISOString().split('T')[0];

      if (!grouped[day]) {
        grouped[day] = { totalVentas: 0, totalTransferencia: 0, totalCosto: 0 };
      }

      const precio = Number(v.precio_cobrado) || 0;
      const cantidad = Number(v.cantidad) || 0;
      const costo = Number(v.costo_venta) || 0;
      const formaPago = v.forma_pago || '';
      const montoTransferencia = Number(v.cantidad_pagada_transferencia_cup) || 0;

      grouped[day].totalVentas += precio * cantidad;
      grouped[day].totalCosto += costo * cantidad;

      if (formaPago === 'Transferencia CUP') {
        grouped[day].totalTransferencia += precio * cantidad;
      } else if (formaPago === 'Efectivo y Transferencia') {
        grouped[day].totalTransferencia += montoTransferencia;
      }
    }

    // Generar lista completa de días
    const days = [];
    const s = new Date(fechaInicio.value + 'T00:00:00');
    const e = new Date(fechaFin.value + 'T00:00:00');
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      days.push(d.toISOString().split('T')[0]);
    }

    const points = days.map(day => ({
      day,
      totalVentas: grouped[day]?.totalVentas || 0,
      totalTransferencia: grouped[day]?.totalTransferencia || 0,
      totalCosto: grouped[day]?.totalCosto || 0,
    }));

    informeBData.value = points;
  } catch (err) {
    console.error('Informe B error:', err);
    informeBError.value = err?.message || String(err);
  } finally {
    isLoadingInformeB.value = false;
  }
}

// Totales generales (a partir de informeBData, que ya tiene sumas por día)
const totalGeneralVentas = computed(() => {
  return informeBData.value.reduce((acc, d) => acc + d.totalVentas, 0);
});
const totalGeneralTransferencia = computed(() => {
  return informeBData.value.reduce((acc, d) => acc + d.totalTransferencia, 0);
});
const totalGeneralCosto = computed(() => {
  return informeBData.value.reduce((acc, d) => acc + d.totalCosto, 0);
});
const ganancia = computed(() => totalGeneralVentas.value - totalGeneralCosto.value);

// Datos para el gráfico de pastel (top 5 productos por ganancia)
const pieData = computed(() => {
  const productosMap = new Map(); // key: id_producto, value: { nombre, ganancia }

  for (const v of ventasRaw.value) {
    if (!v.producto) continue;
    const id = v.producto.id_producto;
    const nombre = v.producto.nombre;
    const precio = Number(v.precio_cobrado) || 0;
    const cantidad = Number(v.cantidad) || 0;
    const costo = Number(v.costo_venta) || 0;
    const gananciaProd = (precio * cantidad) - (costo * cantidad);

    if (!productosMap.has(id)) {
      productosMap.set(id, { nombre, ganancia: 0 });
    }
    productosMap.get(id).ganancia += gananciaProd;
  }

  // Convertir a array y ordenar por ganancia descendente
  const productosArray = Array.from(productosMap.values()).sort((a, b) => b.ganancia - a.ganancia);

  // Tomar top 5 y agrupar el resto
  const top5 = productosArray.slice(0, 5);
  const otros = productosArray.slice(5);

  const otrosGanancia = otros.reduce((acc, p) => acc + p.ganancia, 0);

  const result = top5.map(p => ({ 
    name: p.nombre, 
    value: p.ganancia 
  }));
  
  if (otrosGanancia > 0) {
    result.push({ 
      name: 'Otros', 
      value: otrosGanancia 
    });
  }
  
  return result;
});

// Inicializar y actualizar gráfico de líneas
function initLineChart() {
  if (!chartContainer.value) return;
  if (lineChart) {
    lineChart.dispose();
  }
  lineChart = echarts.init(chartContainer.value);
  updateLineChart();
}

function updateLineChart() {
  if (!lineChart || informeBData.value.length === 0) return;

  const days = informeBData.value.map(d => d.day);
  const ventasData = informeBData.value.map(d => d.totalVentas);
  const transferenciaData = informeBData.value.map(d => d.totalTransferencia);
  const costoData = informeBData.value.map(d => d.totalCosto);

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        let res = params[0].axisValue + '<br/>';
        params.forEach(p => {
          res += `${p.marker} ${p.seriesName}: ${formatNumber(p.value)} CUP<br/>`;
        });
        return res;
      }
    },
    legend: {
      data: ['Total Ventas', 'Transferencias', 'Costo'],
      bottom: 0,
      icon: 'circle'
    },
    grid: {
      left: '5%',
      right: '5%',
      top: '10%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLabel: {
        rotate: 45,
        interval: 0,
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      name: 'CUP',
      nameLocation: 'middle',
      nameGap: 40,
      axisLabel: {
        formatter: (value) => formatNumber(value)
      }
    },
    dataZoom: [
      {
        type: 'slider',
        start: 0,
        end: 100,
        minValueSpan: 7,
      },
      {
        type: 'inside',
        start: 0,
        end: 100
      }
    ],
    series: [
      {
        name: 'Total Ventas',
        type: 'line',
        data: ventasData,
        color: '#10b981',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2 }
      },
      {
        name: 'Transferencias',
        type: 'line',
        data: transferenciaData,
        color: '#3b82f6',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2 }
      },
      {
        name: 'Costo',
        type: 'line',
        data: costoData,
        color: '#ef4444',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2 }
      }
    ]
  };

  lineChart.setOption(option);
}

// Inicializar y actualizar gráfico de pastel MEJORADO
function initPieChart() {
  if (!pieChartContainer.value) return;
  if (pieChart) {
    pieChart.dispose();
  }
  pieChart = echarts.init(pieChartContainer.value);
  updatePieChart();
}

function updatePieChart() {
  if (!pieChart || pieData.value.length === 0) return;

  // Calcular total para porcentajes
  const total = pieData.value.reduce((acc, item) => acc + item.value, 0);

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        return `${params.name}<br/>
                Ganancia: ${formatNumber(params.value)} CUP<br/>
                Porcentaje: ${Number(params.percent).toFixed(1)}%`;
      }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle',
      textStyle: { fontSize: 11 },
      formatter: function(name) {
        const item = pieData.value.find(d => d.name === name);
        if (item) {
          const percent = ((item.value / total) * 100).toFixed(1);
          return `${name}: ${formatNumber(item.value)} CUP (${percent}%)`;
        }
        return name;
      }
    },
    series: [
      {
        name: 'Ganancia por producto',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside',
          formatter: function(params) {
            // Mostrar valor y porcentaje fuera de la porción
            return `${params.percent.toFixed(1)}%`;
          },
          fontSize: 11
        },
        emphasis: {
          label: {
            show: true,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          length: 10,
          length2: 10,
          smooth: true
        },
        data: pieData.value.map(item => ({
          name: item.name,
          value: item.value
        }))
      }
    ]
  };

  pieChart.setOption(option);
}

// Observar cambios en los datos para actualizar ambos gráficos
watch(informeBData, () => {
  nextTick(() => {
    updateLineChart();
  });
});

watch(ventasRaw, () => {
  nextTick(() => {
    updatePieChart();
  });
}, { deep: true });

// Inicializar gráficos cuando los contenedores estén listos y haya datos
watch([chartContainer, informeBData], ([newContainer, newData]) => {
  if (newContainer && newData.length > 0) {
    initLineChart();
  }
}, { immediate: true });

watch([pieChartContainer, ventasRaw], ([newContainer, newData]) => {
  if (newContainer && newData.length > 0) {
    initPieChart();
  }
}, { immediate: true });

// Manejar redimensionamiento
function handleResize() {
  if (lineChart) lineChart.resize();
  if (pieChart) pieChart.resize();
}

onMounted(() => {
  setPrevMonthRange();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (lineChart) lineChart.dispose();
  if (pieChart) pieChart.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
/* Estilos adicionales si son necesarios */
</style>