<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { createChartInstance, addCandlestickSeries, resizeChart } from '@/core/charts/factory'
import { chartManager } from '@/core/charts/manager'
import { useChartStore } from '@/stores/chart.store'
import type { ChartConfig } from '@/core/charts/types'

const props = defineProps<{
  config?: Partial<ChartConfig>
  data?: any[]
}>()

const chartStore = useChartStore()
const chartContainer = ref<HTMLElement | null>(null)
let chartInstance: ReturnType<typeof createChartInstance> | null = null

const chartId = `kline-${Date.now()}`

const mergedConfig = {
  ...chartStore.chartConfig,
  ...props.config,
}

function initChart() {
  if (!chartContainer.value) return

  performance.mark('kline-chart-init-start')

  chartInstance = createChartInstance(chartContainer.value, mergedConfig)
  chartManager.addChart(chartId, chartInstance, mergedConfig)

  if (props.data && props.data.length > 0) {
    addCandlestickSeries(chartInstance, props.data)
  } else if (chartStore.currentData.length > 0) {
    addCandlestickSeries(chartInstance, chartStore.currentData)
  }

  const resizeObserver = new ResizeObserver(() => {
    if (chartInstance && chartContainer.value) {
      resizeChart(chartInstance, chartContainer.value.clientWidth, chartContainer.value.clientHeight)
    }
  })

  if (chartContainer.value) {
    resizeObserver.observe(chartContainer.value)
  }

  performance.mark('kline-chart-init-end')
  performance.measure('kline-chart-init', 'kline-chart-init-start', 'kline-chart-init-end')
}

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  if (chartInstance) {
    chartManager.removeChart(chartId)
  }
})

watch(() => props.data, () => {
  if (chartInstance && props.data) {
    chartManager.removeChart(chartId)
    initChart()
  }
})
</script>

<template>
  <div class="kline-chart">
    <div ref="chartContainer" class="chart-container" />
    <div class="chart-overlay">
      <slot name="overlay" />
    </div>
  </div>
</template>

<style scoped>
.kline-chart {
  position: relative;
  width: 100%;
  min-height: 400px;
  background: v-bind('mergedConfig.theme === "dark" ? "#1a1a2e" : "#ffffff"');
  border-radius: 8px;
  overflow: hidden;
}

.chart-container {
  width: 100%;
  height: 400px;
}

.chart-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  pointer-events: none;
}
</style>
