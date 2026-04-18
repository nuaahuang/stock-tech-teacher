import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CandlestickData, ChartConfig } from '@/core/charts/types'
import { generateMockCandlestickData } from '@/core/data/generator'
import { validateCandlestickData } from '@/core/data/validator'

export const useChartStore = defineStore('chart', () => {
  const currentData = ref<CandlestickData[]>([])
  const chartConfig = ref<ChartConfig>({
    theme: 'dark',
    width: 800,
    height: 400,
    watermarkText: '模拟数据，仅供教学使用',
    showRiskDisclaimer: true,
    performanceMarksEnabled: true,
  })
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const dataCount = computed(() => currentData.value.length)
  const hasData = computed(() => currentData.value.length > 0)

  const priceStats = computed(() => {
    if (!hasData.value) return null

    const closes = currentData.value.map(d => d.close)
    const min = Math.min(...closes)
    const max = Math.max(...closes)
    const latest = closes[closes.length - 1]

    return { min, max, latest }
  })

  function loadMockData(options?: { bars?: number; trend?: 'up' | 'down' | 'sideways' }) {
    isLoading.value = true
    error.value = null

    performance.mark('store-load-mock-data-start')

    try {
      const data = generateMockCandlestickData({
        bars: options?.bars || 100,
        trend: options?.trend || 'sideways',
        volatility: 0.02,
      })

      const validation = validateCandlestickData(data)
      if (!validation.valid) {
        error.value = validation.errors.join(', ')
        return
      }

      currentData.value = data
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载数据失败'
    } finally {
      isLoading.value = false
      performance.mark('store-load-mock-data-end')
      performance.measure('store-load-mock-data', 'store-load-mock-data-start', 'store-load-mock-data-end')
    }
  }

  function updateConfig(config: Partial<ChartConfig>) {
    chartConfig.value = { ...chartConfig.value, ...config }
  }

  function clearData() {
    currentData.value = []
    error.value = null
  }

  return {
    currentData,
    chartConfig,
    isLoading,
    error,
    dataCount,
    hasData,
    priceStats,
    loadMockData,
    updateConfig,
    clearData,
  }
})
