<script setup lang="ts">
/**
 * MA 移动平均线教学图表组件
 * 整合 K线图表和 MA 均线指标
 */

import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { CandlestickData, LineData } from '@/core/charts/types'
import type { Feature } from '@/components/framework/types'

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
    priceLabel?: boolean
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
    priceLabel: true,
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
let ma5Series: any = null
let ma10Series: any = null
let ma20Series: any = null
let ma60Series: any = null
let playheadSeries: any = null
let resizeObserver: ResizeObserver | null = null

// MA 颜色配置
const MA_COLORS = {
  ma5: '#94A3B8',
  ma10: '#3B82F6',
  ma20: '#8B5CF6',
  ma60: '#F59E0B',
}

// 主题颜色
const THEME_COLORS = {
  dark: {
    backgroundColor: '#1a1a2e',
    textColor: '#9ca3af',
    gridColor: 'rgba(255, 255, 255, 0.06)',
  },
  light: {
    backgroundColor: '#FFFFFF',
    textColor: '#6b7280',
    gridColor: 'rgba(0, 0, 0, 0.06)',
  },
}

/**
 * 初始化图表
 */
function initChart() {
  if (!chartContainer.value) return

  performance.mark('ma-chart-init-start')

  // 动态导入 lightweight-charts
  import('lightweight-charts').then((module) => {
    const { createChart } = module

    // 创建图表
    const container = chartContainer.value as HTMLElement
    chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 400,
      layout: {
        background: { color: THEME_COLORS[props.theme || 'dark'].backgroundColor },
        textColor: THEME_COLORS[props.theme || 'dark'].textColor,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: THEME_COLORS[props.theme || 'dark'].gridColor },
        horzLines: { color: THEME_COLORS[props.theme || 'dark'].gridColor },
      },
      crosshair: {
        mode: 1,
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      rightPriceScale: {
        borderColor: 'rgba(197, 203, 206, 0.2)',
      },
    })

    // 添加 K 线系列（使用旧版 API）
    candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    })

    // 添加 MA5 系列
    ma5Series = chart.addLineSeries({
      color: MA_COLORS.ma5,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma5 ?? true,
      title: 'MA5',
    })

    // 添加 MA10 系列
    ma10Series = chart.addLineSeries({
      color: MA_COLORS.ma10,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma10 ?? true,
      title: 'MA10',
    })

    // 添加 MA20 系列
    ma20Series = chart.addLineSeries({
      color: MA_COLORS.ma20,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma20 ?? true,
      title: 'MA20',
    })

    // 添加 MA60 系列
    ma60Series = chart.addLineSeries({
      color: MA_COLORS.ma60,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: props.visibility?.ma60 ?? true,
      title: 'MA60',
    })

    // 添加播放线
    playheadSeries = chart.addLineSeries({
      color: '#0049DB',
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    // 设置数据
    updateData()

    // 监听时间轴变化
    chart.timeScale().subscribeVisibleLogicalRangeChange((range: any) => {
      if (range) {
        emit('timeRangeChange', {
          from: '',
          to: '',
        })
      }
    })

    // 设置 resize 监听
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

  // 设置 K 线数据
  if (props.klineData && props.klineData.length > 0) {
    candlestickSeries.setData(props.klineData)
  }

  // 设置 MA 数据
  if (props.maData && props.maData.length > 0) {
    // MA5
    if (props.visibility?.ma5 !== false) {
      const ma5Data: LineData[] = props.maData
        .filter(d => d.ma5 != null && !isNaN(d.ma5))
        .map(d => ({ time: d.time, value: d.ma5 }))
      ma5Series.setData(ma5Data)
    }

    // MA10
    if (props.visibility?.ma10 !== false) {
      const ma10Data: LineData[] = props.maData
        .filter(d => d.ma10 != null && !isNaN(d.ma10))
        .map(d => ({ time: d.time, value: d.ma10 }))
      ma10Series.setData(ma10Data)
    }

    // MA20
    if (props.visibility?.ma20 !== false) {
      const ma20Data: LineData[] = props.maData
        .filter(d => d.ma20 != null && !isNaN(d.ma20))
        .map(d => ({ time: d.time, value: d.ma20 }))
      ma20Series.setData(ma20Data)
    }

    // MA60
    if (props.visibility?.ma60 !== false) {
      const ma60Data: LineData[] = props.maData
        .filter(d => d.ma60 != null && !isNaN(d.ma60))
        .map(d => ({ time: d.time, value: d.ma60 }))
      ma60Series.setData(ma60Data)
    }
  }

  // 适应时间范围
  chart.timeScale().fitContent()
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
 * 滚动到特征点
 */
function scrollToFeature(index: number) {
  scrollToPosition(index)
}

/**
 * 清除高亮
 */
function clearHighlight() {
  if (playheadSeries) {
    playheadSeries.setData([])
  }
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

// 生命周期
onMounted(() => {
  initChart()
})

onUnmounted(() => {
  destroyChart()
})

// 监听数据变化
watch(
  () => [props.klineData, props.maData],
  () => {
    if (chart) {
      updateData()
    }
  },
  { deep: true }
)

// 监听主题变化
watch(
  () => props.theme,
  () => {
    if (chart) {
      destroyChart()
      initChart()
    }
  }
)

// 监听可见性变化
watch(
  () => props.visibility,
  () => {
    if (chart) {
      updateData()
    }
  },
  { deep: true }
)

defineExpose({
  scrollToPosition,
  scrollToFeature,
  clearHighlight,
})
</script>

<template>
  <div class="ma-chart">
    <div ref="chartContainer" class="chart-container" />
    <!-- MA 图例 -->
    <div class="ma-legend">
      <span class="legend-item" style="color: #94A3B8;">MA5</span>
      <span class="legend-item" style="color: #3B82F6;">MA10</span>
      <span class="legend-item" style="color: #8B5CF6;">MA20</span>
      <span class="legend-item" style="color: #F59E0B;">MA60</span>
    </div>
  </div>
</template>

<style scoped>
.ma-chart {
  position: relative;
  width: 100%;
  height: 100%;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 300px;
}

.ma-legend {
  position: absolute;
  top: 24px;
  left: 60px;
  display: flex;
  gap: 12px;
  font-size: 11px;
  font-weight: 600;
  pointer-events: none;
  z-index: 10;
}

.legend-item {
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 3px;
}
</style>
