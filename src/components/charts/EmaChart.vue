<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import type { Kline, IndicatorData, Feature } from '@/components/framework/types'

interface Props {
  klines: Kline[]
  indicatorData: IndicatorData[]
  features: Feature[]
  params: Record<string, number>
  visibility: Record<string, boolean>
  height?: number
  width?: number
}

const props = withDefaults(defineProps<Props>(), {
  visibility: () => ({}),
})

const emit = defineEmits<{
  (e: 'feature-click', feature: Feature, index: number): void
  (e: 'time-range-change', start: number, end: number): void
}>()

const chartContainer = ref<HTMLElement | null>(null)

// 图表实例（与 MaChart 保持一致的变量声明方式）
let chart: any = null
let candlestickSeries: any = null
let ema5Series: any = null
let ema10Series: any = null
let ema20Series: any = null
let ema60Series: any = null
let highlightLineSeries: any = null
let resizeObserver: ResizeObserver | null = null

// 当前高亮的特征索引
let highlightedFeatureIndex: number | null = null
let allHighlightedIndices: number[] = []

// 颜色配置
const THEME_COLORS = {
  dark: {
    backgroundColor: '#FFFFFF',
    textColor: '#44474E',
    gridColor: 'rgba(227, 229, 232, 0.12)',
    borderColor: 'rgba(195, 197, 216, 0.1)',
    klineUpColor: '#ef5350',
    klineDownColor: '#26a69a',
  },
  light: {
    backgroundColor: '#FFFFFF',
    textColor: '#44474E',
    gridColor: 'rgba(227, 229, 232, 0.12)',
    borderColor: 'rgba(195, 197, 216, 0.1)',
    klineUpColor: '#ef5350',
    klineDownColor: '#26a69a',
  },
}

const EMA_COLORS: Record<string, string> = {
  ema5: '#94A3B8',
  ema10: '#3B82F6',
  ema20: '#8B5CF6',
  ema60: '#F59E0B',
}

/**
 * 滚动图表到最左侧
 */
function scrollToLeft() {
  if (!chart) return
  chart.timeScale().fitContent()
  const logicalRange = chart.timeScale().getVisibleLogicalRange()
  if (logicalRange) {
    chart.timeScale().setVisibleLogicalRange({
      from: -2,
      to: logicalRange.to,
    })
  }
}

/**
 * 初始化图表
 */
function initChart() {
  if (!chartContainer.value) return
  doInitChart()
}

function doInitChart() {
  import('lightweight-charts').then((module) => {
    const { createChart } = module

    // 组件可能已卸载
    if (!chartContainer.value) return

    const themeColors = THEME_COLORS.dark

    const container = chartContainer.value as HTMLElement
    chart = createChart(container, {
      width: container.clientWidth || 800,
      height: container.clientHeight || 400,
      layout: {
        background: { color: themeColors.backgroundColor },
        textColor: themeColors.textColor,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: themeColors.gridColor },
        horzLines: { color: themeColors.gridColor },
      },
      crosshair: {
        mode: 1,
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: themeColors.borderColor,
        rightOffset: 12,
      },
      rightPriceScale: {
        borderColor: themeColors.borderColor,
      },
    })

    // K 线系列
    candlestickSeries = chart.addCandlestickSeries({
      upColor: themeColors.klineUpColor,
      downColor: themeColors.klineDownColor,
      borderUpColor: themeColors.klineUpColor,
      borderDownColor: themeColors.klineDownColor,
      wickUpColor: themeColors.klineUpColor,
      wickDownColor: themeColors.klineDownColor,
    })

    // 特征点高亮垂直线
    highlightLineSeries = chart.addLineSeries({
      color: '#FFD700',
      lineWidth: 2,
      lineStyle: 0,
      visible: false,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    // EMA 系列
    ema5Series = chart.addLineSeries({
      color: EMA_COLORS.ema5,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'EMA5',
    })
    ema10Series = chart.addLineSeries({
      color: EMA_COLORS.ema10,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'EMA10',
    })
    ema20Series = chart.addLineSeries({
      color: EMA_COLORS.ema20,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'EMA20',
    })
    ema60Series = chart.addLineSeries({
      color: EMA_COLORS.ema60,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'EMA60',
    })

    // 设置 ResizeObserver
    if (chartContainer.value) {
      const containerEl = chartContainer.value as HTMLElement
      resizeObserver = new ResizeObserver(() => {
        if (chart && containerEl) {
          chart.applyOptions({
            width: containerEl.clientWidth,
            height: containerEl.clientHeight,
          })
        }
      })
      resizeObserver.observe(containerEl)
    }

    // 如果有数据，立即设置
    if (props.klines && props.klines.length > 0) {
      updateData()
      nextTick(() => {
        setTimeout(scrollToLeft, 50)
      })
    }
  })
}

/**
 * 更新图表数据
 */
function updateData() {
  if (!candlestickSeries || !ema5Series || !ema10Series || !ema20Series || !ema60Series) return

  // 直接使用原始 klines 数据（与 MaChart 一致，time 字段原样传入）
  if (props.klines && props.klines.length > 0) {
    candlestickSeries.setData(props.klines)
  }

  // EMA 指标数据：只取与 klines 时间范围一致的数据
  if (props.indicatorData && props.indicatorData.length > 0) {
    const klineTimeSet = new Set(props.klines.map(k => k.time))

    if (props.visibility?.ema5 !== false) {
      const ema5Data = props.indicatorData
        .filter(d => d.ema5 != null && !isNaN(d.ema5) && klineTimeSet.has(d.time))
        .map(d => ({ time: d.time, value: d.ema5 }))
      ema5Series.setData(ema5Data)
    }

    if (props.visibility?.ema10 !== false) {
      const ema10Data = props.indicatorData
        .filter(d => d.ema10 != null && !isNaN(d.ema10) && klineTimeSet.has(d.time))
        .map(d => ({ time: d.time, value: d.ema10 }))
      ema10Series.setData(ema10Data)
    }

    if (props.visibility?.ema20 !== false) {
      const ema20Data = props.indicatorData
        .filter(d => d.ema20 != null && !isNaN(d.ema20) && klineTimeSet.has(d.time))
        .map(d => ({ time: d.time, value: d.ema20 }))
      ema20Series.setData(ema20Data)
    }

    if (props.visibility?.ema60 !== false) {
      const ema60Data = props.indicatorData
        .filter(d => d.ema60 != null && !isNaN(d.ema60) && klineTimeSet.has(d.time))
        .map(d => ({ time: d.time, value: d.ema60 }))
      ema60Series.setData(ema60Data)
    }
  }

  // 更新可见性
  updateVisibility()

  // 添加特征点标记
  addFeatureMarkers()
}

/**
 * 更新可见性
 */
function updateVisibility() {
  const v = props.visibility ?? {}
  if (ema5Series) ema5Series.applyOptions({ visible: v.ema5 !== false })
  if (ema10Series) ema10Series.applyOptions({ visible: v.ema10 !== false })
  if (ema20Series) ema20Series.applyOptions({ visible: v.ema20 !== false })
  if (ema60Series) ema60Series.applyOptions({ visible: v.ema60 !== false })
}

/**
 * 添加特征点标记（与 MaChart 一致，使用 setMarkers）
 */
function addFeatureMarkers() {
  if (!candlestickSeries) return

  const markersList: any[] = []

  props.features.forEach((feature) => {
    const kline = props.klines[feature.index]
    if (!kline) return

    markersList.push({
      time: kline.time,
      position: 'aboveBar',
      color: '#FFD700',
      shape: 'arrowUp',
      text: '★',
    })
  })

  // 按时间排序
  markersList.sort((a, b) => {
    if (a.time < b.time) return -1
    if (a.time > b.time) return 1
    return 0
  })

  candlestickSeries.setMarkers(markersList)
}

/**
 * 滚动到特征点位置并高亮
 */
function scrollToFeature(klineIndex: number) {
  if (!chart || !props.klines || props.klines.length === 0) return
  if (klineIndex < 0 || klineIndex >= props.klines.length) return

  // 居中显示目标位置
  const logicalRange = chart.timeScale().getVisibleLogicalRange()
  if (logicalRange) {
    const visibleBars = logicalRange.to - logicalRange.from
    const targetFrom = klineIndex - Math.floor(visibleBars / 2)
    chart.timeScale().setVisibleLogicalRange({
      from: Math.max(0, targetFrom),
      to: Math.max(0, targetFrom) + visibleBars,
    })
  } else {
    chart.timeScale().scrollToPosition(klineIndex, true)
  }

  // 高亮特征点
  highlightFeature(klineIndex, '#FFD700', true)
}

/**
 * 高亮特征点（与 MaChart 一致）
 */
function highlightFeature(klineIndex: number, color: string, highlightAll: boolean = false) {
  if (!chart || !candlestickSeries || !highlightLineSeries) return

  // 清除之前的高亮
  if (highlightedFeatureIndex !== null) {
    candlestickSeries.setMarkers([])
  }

  // 添加星星标记
  const k = props.klines[klineIndex]
  if (k) {
    const starMarkers: any[] = []

    if (highlightAll) {
      // 高亮所有同类特征点
      const feature = props.features?.find(f => f.index === klineIndex)
      if (feature) {
        const sameTypeFeatures = props.features?.filter(f => f.type === feature.type) || []
        sameTypeFeatures.forEach(f => {
          const fk = props.klines[f.index]
          if (fk) {
            starMarkers.push({
              time: fk.time,
              position: 'aboveBar',
              color: color,
              shape: 'arrowUp',
              text: '★',
            })
          }
        })
      }
    } else {
      starMarkers.push({
        time: k.time,
        position: 'aboveBar',
        color: color,
        shape: 'arrowUp',
        text: '★',
      })
    }

    starMarkers.sort((a, b) => {
      if (a.time < b.time) return -1
      if (a.time > b.time) return 1
      return 0
    })

    candlestickSeries.setMarkers(starMarkers)
  }

  // 高亮垂直线
  if (highlightLineSeries && k) {
    const priceTop = k.high + (k.high - k.low) * 3
    const priceBottom = k.low - (k.high - k.low) * 3
    const nextIndex = klineIndex + 1
    const nextTime = nextIndex < props.klines.length ? props.klines[nextIndex].time as any : undefined
    const lineData: any[] = [{ time: k.time as any, value: priceBottom }]
    if (nextTime) {
      lineData.push({ time: nextTime, value: priceTop })
    }
    highlightLineSeries.setData(lineData)
    highlightLineSeries.applyOptions({ color, visible: true })
  }

  highlightedFeatureIndex = klineIndex
}

/**
 * 清除高亮
 */
function clearHighlight() {
  if (candlestickSeries) {
    candlestickSeries.setMarkers([])
  }
  if (highlightLineSeries) {
    highlightLineSeries.setData([])
    highlightLineSeries.applyOptions({ visible: false })
  }
  highlightedFeatureIndex = null
  allHighlightedIndices = []
}

/**
 * 销毁图表
 */
function destroyChart() {
  resizeObserver?.disconnect()
  resizeObserver = null

  if (chart) {
    chart.remove()
    chart = null
  }
  candlestickSeries = null
  ema5Series = null
  ema10Series = null
  ema20Series = null
  ema60Series = null
  highlightLineSeries = null
}

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  destroyChart()
})

// 监听数据变化
watch(
  () => [props.klines, props.indicatorData],
  () => {
    if (chart) {
      updateData()
      nextTick(() => {
        setTimeout(scrollToLeft, 50)
      })
    }
  },
  { deep: true }
)

// 监听可见性变化
watch(
  () => props.visibility,
  () => {
    if (chart) {
      updateVisibility()
    }
  },
  { deep: true }
)

defineExpose({
  updateData,
  scrollToFeature,
  clearHighlight,
})
</script>

<template>
  <div class="ema-chart-root">
    <div ref="chartContainer" class="chart-container" />
    <!-- 水印 -->
    <div class="watermark">模拟数据，仅供教学使用</div>
  </div>
</template>

<style scoped>
.ema-chart-root {
  position: relative;
  width: 100%;
  height: 100%;
  background: #FFFFFF;
  border-radius: 8px;
}

.chart-container {
  width: 100%;
  height: 100%;
}

.watermark {
  position: absolute;
  bottom: 16px;
  right: 12px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.08);
  pointer-events: none;
  user-select: none;
  z-index: 10;
}
</style>
