<script setup lang="ts">
/**
 * MA 移动平均线教学图表组件
 * 整合 K线图表和 MA 均线指标
 * 支持特征点高亮、星星标记、居中滚动
 */

import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import type { CandlestickData, LineData } from '@/core/charts/types'
import type { Feature } from '@/components/framework/types'
import { MAFeatureType, FEATURE_HIGHLIGHT_COLORS } from '@/core/ma/types'

const props = withDefaults(defineProps<{
  /** K线数据 */
  klineData?: CandlestickData[]
  /** MA 指标数据 */
  maData?: Array<{
    time: string
    ma5: number
    ma10: number
    ma20: number
    ma60: number
  }>
  /** 特征点列表 */
  features?: Feature[]
  /** 当前播放索引 */
  currentIndex?: number
  /** 是否正在播放 */
  isPlaying?: boolean
  /** 主题 */
  theme?: 'dark' | 'light'
  /** 可见性配置 */
  visibility?: {
    ma5?: boolean
    ma10?: boolean
    ma20?: boolean
    ma60?: boolean
  }
}>(), {
  theme: 'dark',
  currentIndex: 0,
  isPlaying: false,
  visibility: () => ({
    ma5: true,
    ma10: true,
    ma20: true,
    ma60: true,
  }),
})

const emit = defineEmits<{
  ready: []
  timeRangeChange: [range: { from: string; to: string }]
}>()

// Refs
const chartContainer = ref<HTMLElement | null>(null)

// 图表实例
let chart: any = null
let candlestickSeries: any = null
let highlightLineSeries: any = null
let ma5Series: any = null
let ma10Series: any = null
let ma20Series: any = null
let ma60Series: any = null
let playheadSeries: any = null
let resizeObserver: ResizeObserver | null = null

// 当前高亮的特征索引
let highlightedFeatureIndex: number | null = null
let allHighlightedIndices: number[] = []

// MA 颜色配置
const MA_COLORS = {
  ma5: '#94A3B8',
  ma10: '#3B82F6',
  ma20: '#8B5CF6',
  ma60: '#F59E0B',
}

// 主题颜色（与 MACD 保持一致）
const THEME_COLORS = {
  dark: {
    backgroundColor: '#FFFFFF',
    textColor: '#44474E',
    gridColor: 'rgba(227, 229, 232, 0.12)',
    borderColor: 'rgba(195, 197, 216, 0.1)',
    watermarkColor: 'rgba(0, 0, 0, 0.08)',
    klineUpColor: '#ef5350',
    klineDownColor: '#26a69a',
  },
  light: {
    backgroundColor: '#FFFFFF',
    textColor: '#44474E',
    gridColor: 'rgba(227, 229, 232, 0.12)',
    borderColor: 'rgba(195, 197, 216, 0.1)',
    watermarkColor: 'rgba(0, 0, 0, 0.08)',
    klineUpColor: '#ef5350',
    klineDownColor: '#26a69a',
  },
}

// 特征类型对应的高亮颜色
const featureTypeHighlightColors: Record<string, string> = {
  [MAFeatureType.GoldenCross]: '#FFD700',
  [MAFeatureType.DeathCross]: '#EF4444',
  [MAFeatureType.BullishAlignment]: '#10B981',
  [MAFeatureType.BearishAlignment]: '#EF4444',
  [MAFeatureType.MaSupport]: '#10B981',
  [MAFeatureType.MaResistance]: '#EF4444',
  [MAFeatureType.MaConvergence]: '#F59E0B',
  [MAFeatureType.MaDivergence]: '#3B82F6',
  [MAFeatureType.MaEntanglement]: '#94A3B8',
  [MAFeatureType.GranvilleBuy1]: '#10B981',
  [MAFeatureType.GranvilleBuy2]: '#10B981',
  [MAFeatureType.GranvilleBuy3]: '#10B981',
  [MAFeatureType.GranvilleBuy4]: '#10B981',
  [MAFeatureType.GranvilleSell1]: '#EF4444',
  [MAFeatureType.GranvilleSell2]: '#EF4444',
  [MAFeatureType.GranvilleSell3]: '#EF4444',
  [MAFeatureType.GranvilleSell4]: '#EF4444',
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

  const tryInit = () => {
    if (!chartContainer.value || chartContainer.value.clientWidth === 0 || chartContainer.value.clientHeight === 0) {
      setTimeout(tryInit, 50)
      return
    }
    doInitChart()
  }

  tryInit()
}

function doInitChart() {
  performance.mark('ma-chart-init-start')

  import('lightweight-charts').then((module) => {
    const { createChart } = module

    // 组件可能已卸载
    if (!chartContainer.value) return

    const themeColors = THEME_COLORS[props.theme || 'dark']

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

    // MA 系列
    ma5Series = chart.addLineSeries({
      color: MA_COLORS.ma5,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma5 ?? true,
      title: 'MA5',
    })

    ma10Series = chart.addLineSeries({
      color: MA_COLORS.ma10,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma10 ?? true,
      title: 'MA10',
    })

    ma20Series = chart.addLineSeries({
      color: MA_COLORS.ma20,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma20 ?? true,
      title: 'MA20',
    })

    ma60Series = chart.addLineSeries({
      color: MA_COLORS.ma60,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma60 ?? true,
      title: 'MA60',
    })

    // 播放线
    playheadSeries = chart.addLineSeries({
      color: '#0049DB',
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    // resize 监听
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

    // 如果有数据，立即设置
    if (props.klineData && props.klineData.length > 0) {
      updateData()
      nextTick(() => {
        setTimeout(scrollToLeft, 50)
      })
    }

    emit('ready')
    performance.mark('ma-chart-init-end')
    performance.measure('ma-chart-init', 'ma-chart-init-start', 'ma-chart-init-end')
  })
}

/**
 * 更新图表数据
 */
function updateData() {
  if (!candlestickSeries || !ma5Series || !ma10Series || !ma20Series || !ma60Series) return

  if (props.klineData && props.klineData.length > 0) {
    candlestickSeries.setData(props.klineData)
  }

  if (props.maData && props.maData.length > 0) {
    if (props.visibility?.ma5 !== false) {
      const ma5Data: LineData[] = props.maData
        .filter(d => d.ma5 != null && !isNaN(d.ma5))
        .map(d => ({ time: d.time, value: d.ma5 }))
      ma5Series.setData(ma5Data)
    }

    if (props.visibility?.ma10 !== false) {
      const ma10Data: LineData[] = props.maData
        .filter(d => d.ma10 != null && !isNaN(d.ma10))
        .map(d => ({ time: d.time, value: d.ma10 }))
      ma10Series.setData(ma10Data)
    }

    if (props.visibility?.ma20 !== false) {
      const ma20Data: LineData[] = props.maData
        .filter(d => d.ma20 != null && !isNaN(d.ma20))
        .map(d => ({ time: d.time, value: d.ma20 }))
      ma20Series.setData(ma20Data)
    }

    if (props.visibility?.ma60 !== false) {
      const ma60Data: LineData[] = props.maData
        .filter(d => d.ma60 != null && !isNaN(d.ma60))
        .map(d => ({ time: d.time, value: d.ma60 }))
      ma60Series.setData(ma60Data)
    }
  }
}

/**
 * 滚动到指定位置
 */
function scrollToPosition(index: number) {
  if (!chart || !props.klineData) return
  if (index >= 0 && index < props.klineData.length) {
    chart.timeScale().scrollToPosition(index, true)
  }
}

/**
 * 滚动到特征点位置并高亮（与 MACD 逻辑一致：居中显示 + 星星标记 + 高亮所有同类）
 */
function scrollToFeature(klineIndex: number) {
  if (!chart || !props.klineData || props.klineData.length === 0) return
  if (klineIndex < 0 || klineIndex >= props.klineData.length) return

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

  // 获取特征类型确定高亮颜色
  const feature = props.features?.find(f => f.index === klineIndex)
  const color = feature ? (featureTypeHighlightColors[feature.type] || '#FFD700') : '#FFD700'

  // 高亮所有同类特征点
  highlightFeature(klineIndex, color, true)
}

/**
 * 高亮指定位置的特征点 — 使用 Markers 星星标记 + 垂直高亮线
 */
function highlightFeature(klineIndex: number, color: string = '#FFD700', highlightAllSameType: boolean = false) {
  if (!candlestickSeries || !props.klineData || props.klineData.length === 0) return

  const kline = props.klineData[klineIndex]
  if (!kline) return

  // 检查当前特征类型
  const currentFeature = props.features?.find(f => f.index === klineIndex)
  const featureType = currentFeature?.type

  // 需要高亮的索引列表
  let indicesToHighlight: number[] = [klineIndex]

  // 高亮所有同类特征点
  if (highlightAllSameType && featureType && props.features) {
    const sameTypeFeatures = props.features.filter(f => f.type === featureType)
    indicesToHighlight = sameTypeFeatures.map(f => f.index)
    indicesToHighlight.sort((a, b) => a - b)
  }

  allHighlightedIndices = indicesToHighlight

  // 创建星星 markers（时间必须升序）
  const markers: any[] = indicesToHighlight.map((idx) => {
    const k = props.klineData![idx]
    if (!k) return null
    return {
      time: k.time as any,
      position: 'aboveBar',
      color: color,
      shape: 'arrowUp',
      text: '★',
      size: 2,
    }
  }).filter(Boolean)

  candlestickSeries.setMarkers(markers)

  // 绘制高亮垂直线
  if (highlightLineSeries) {
    const k = props.klineData[klineIndex]
    if (k) {
      const priceTop = k.high + (k.high - k.low) * 3
      const priceBottom = k.low - (k.high - k.low) * 3
      const nextIndex = klineIndex + 1
      const nextTime = nextIndex < props.klineData.length ? props.klineData[nextIndex].time as any : undefined
      const lineData: any[] = [{ time: k.time as any, value: priceBottom }]
      if (nextTime) {
        lineData.push({ time: nextTime, value: priceTop })
      }
      highlightLineSeries.setData(lineData)
      highlightLineSeries.applyOptions({ color, visible: true })
    }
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
  if (playheadSeries) {
    playheadSeries.setData([])
  }
  highlightedFeatureIndex = null
  allHighlightedIndices = []
}

/**
 * 销毁图表
 */
function destroyChart() {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (chart) {
    chart.remove()
    chart = null
  }
}

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  destroyChart()
})

watch(
  () => [props.klineData, props.maData],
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

watch(
  () => props.theme,
  () => {
    if (chart) {
      destroyChart()
      initChart()
    }
  }
)

watch(
  () => props.visibility,
  () => {
    if (chart) {
      updateVisibility()
    }
  },
  { deep: true }
)

/**
 * 更新可见性（控制各条均线的显示/隐藏）
 */
function updateVisibility() {
  const v = props.visibility ?? {}
  if (ma5Series) ma5Series.applyOptions({ visible: v.ma5 !== false })
  if (ma10Series) ma10Series.applyOptions({ visible: v.ma10 !== false })
  if (ma20Series) ma20Series.applyOptions({ visible: v.ma20 !== false })
  if (ma60Series) ma60Series.applyOptions({ visible: v.ma60 !== false })
}

defineExpose({
  scrollToPosition,
  scrollToFeature,
  highlightFeature,
  clearHighlight,
})
</script>

<template>
  <div class="ma-chart-root">
    <div ref="chartContainer" class="chart-container" />
    <!-- 水印 -->
    <div class="watermark">模拟数据，仅供教学使用</div>
  </div>
</template>

<style scoped>
.ma-chart-root {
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
