<script setup lang="ts">
/**
 * MACD 教学图表组件
 * 整合 K线图表和 MACD 指标图表，支持动画播放和特征点标注
 */

import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import type { CandlestickData, LineData, HistogramData } from '@/core/charts/types'
import type {
  MACDChartTheme,
  SubIndicatorVisibility,
  MACDChartColors,
  Feature,
} from '@/core/macd/types'
import {
  FeatureType,
  DARK_THEME_COLORS,
  LIGHT_THEME_COLORS,
  DEFAULT_SUB_INDICATOR_VISIBILITY,
  WATERMARK_TEXT
} from '@/core/macd/types'
import {
  createChart,
  IChartApi,
  ISeriesApi,
  IPriceLine,
} from 'lightweight-charts'

const props = withDefaults(defineProps<{
  /** K线数据 */
  klineData?: CandlestickData[]
  /** DIF 线数据 */
  difData?: LineData[]
  /** DEA 线数据 */
  deaData?: LineData[]
  /** MACD 柱状图数据 */
  histogramData?: HistogramData[]
  /** 主题 */
  theme?: MACDChartTheme
  /** 可见性子指标 */
  visibility?: SubIndicatorVisibility
  /** 是否显示水印 */
  showWatermark?: boolean
  /** 特征点列表 */
  features?: Feature[]
  /** 当前播放索引 */
  currentIndex?: number
  /** 是否正在播放 */
  isPlaying?: boolean
  /** K线区域高度 */
  klineHeight?: number
  /** MACD 区域高度 */
  macdHeight?: number
}>(), {
  theme: 'dark',
  showWatermark: true,
  klineHeight: 300,
  macdHeight: 150,
  currentIndex: 0,
  isPlaying: false,
})

const emit = defineEmits<{
  /** 图表准备好 */
  ready: []
  /** 时间轴变化 */
  timeRangeChange: [range: { from: string; to: string }]
}>()

// Refs
const chartContainer = ref<HTMLElement | null>(null)
const klineContainer = ref<HTMLElement | null>(null)
const macdContainer = ref<HTMLElement | null>(null)

// 动态高度计算
const actualKlineHeight = ref(props.klineHeight)
const actualMacdHeight = ref(props.macdHeight)

function computeHeights() {
  if (props.klineHeight > 0 && props.macdHeight > 0) {
    actualKlineHeight.value = props.klineHeight
    actualMacdHeight.value = props.macdHeight
  } else if (chartContainer.value) {
    // 自适应模式：K线占 62%, MACD占 38%
    const totalHeight = chartContainer.value.clientHeight
    actualKlineHeight.value = Math.floor(totalHeight * 0.62)
    actualMacdHeight.value = totalHeight - actualKlineHeight.value
  }
}

// 标注线条实例
const markerLines: Map<string, any> = new Map()

// 当前高亮的特征点索引
const highlightedFeatureIndex = ref<number | null>(null)

// 所有高亮的特征点索引（用于显示多个同类特征）
const allHighlightedIndices = ref<number[]>([])

// MACD 图上的金叉标记线系列（每个金叉一条独立的线）
const macdCrossLineSeriesList: ISeriesApi<'Line'>[] = []

// 图表实例
let klineChart: IChartApi | null = null
let macdChart: IChartApi | null = null
let klineSeries: ISeriesApi<'Candlestick'> | null = null
let difSeries: ISeriesApi<'Line'> | null = null
let deaSeries: ISeriesApi<'Line'> | null = null
let histogramSeries: ISeriesApi<'Histogram'> | null = null
let zeroAxisPriceLine: IPriceLine | null = null
let priceLineSeries: ISeriesApi<'Line'> | null = null
let playheadSeries: ISeriesApi<'Line'> | null = null
let highlightLineSeries: ISeriesApi<'Line'> | null = null
let highlightMacdLineSeries: ISeriesApi<'Line'> | null = null
let resizeObserver: ResizeObserver | null = null

// 计算颜色
const colors = computed<MACDChartColors>(() => {
  return props.theme === 'dark' ? DARK_THEME_COLORS : LIGHT_THEME_COLORS
})

// 可见性配置
const visibility = computed<SubIndicatorVisibility>(() => {
  return { ...DEFAULT_SUB_INDICATOR_VISIBILITY, ...props.visibility }
})

/**
 * 初始化图表
 */
function initCharts() {
  if (!klineContainer.value || !macdContainer.value) return

  // 先计算高度
  computeHeights()

  performance.mark('macd-chart-init-start')

  // 创建 K 线图表
  klineChart = createChart(klineContainer.value, {
    width: klineContainer.value.clientWidth,
    height: actualKlineHeight.value,
    layout: {
      background: { color: colors.value.backgroundColor },
      textColor: colors.value.textColor,
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: 'rgba(227, 229, 232, 0.12)' },
      horzLines: { color: 'rgba(227, 229, 232, 0.12)' },
    },
    crosshair: {
      mode: 1,
    },
    rightPriceScale: {
      borderColor: 'rgba(195, 197, 216, 0.1)',
    },
    timeScale: {
      borderColor: 'rgba(195, 197, 216, 0.1)',
      timeVisible: true,
      secondsVisible: false,
      rightOffset: -1000, // 较大的偏移让数据从左侧开始
    },
  })

  // K线系列
  klineSeries = klineChart.addCandlestickSeries({
    upColor: colors.value.klineUpColor,
    downColor: colors.value.klineDownColor,
    borderUpColor: colors.value.klineUpColor,
    borderDownColor: colors.value.klineDownColor,
    wickUpColor: colors.value.klineUpColor,
    wickDownColor: colors.value.klineDownColor,
  })

  // 播放头垂直线（初始隐藏）
  playheadSeries = klineChart.addLineSeries({
    color: '#2962FF',  // 专业蓝
    lineWidth: 1,
    lineStyle: 0,
    visible: false,
    priceLineVisible: false,
    lastValueVisible: false,
  })

  // 特征点高亮垂直线
  highlightLineSeries = klineChart.addLineSeries({
    color: '#FFD700',
    lineWidth: 2,
    lineStyle: 0,
    visible: false,
    priceLineVisible: false,
    lastValueVisible: false,
  })

  // 创建 MACD 图表
  macdChart = createChart(macdContainer.value, {
    width: macdContainer.value.clientWidth,
    height: actualMacdHeight.value,
    layout: {
      background: { color: colors.value.backgroundColor },
      textColor: colors.value.textColor,
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: 'rgba(227, 229, 232, 0.12)' },
      horzLines: { color: 'rgba(227, 229, 232, 0.12)' },
    },
    rightPriceScale: {
      borderColor: 'rgba(195, 197, 216, 0.1)',
    },
    timeScale: {
      borderColor: 'rgba(195, 197, 216, 0.1)',
      timeVisible: true,
      secondsVisible: false,
      visible: false,
    },
  })

  // DIF 线
  difSeries = macdChart.addLineSeries({
    color: colors.value.difColor,
    lineWidth: 2,
    visible: visibility.value.dif,
  })

  // DEA 线
  deaSeries = macdChart.addLineSeries({
    color: colors.value.deaColor,
    lineWidth: 2,
    visible: visibility.value.dea,
  })

  // MACD 柱状图
  histogramSeries = macdChart.addHistogramSeries({
    color: colors.value.histogramUpColor,
    visible: visibility.value.histogram,
    priceLineVisible: false,
    lastValueVisible: false,
  })

  // 零轴线（MACD 图中 y=0 的水平线）
  // 在 histogramSeries 上创建价格线，y=0 即零轴
  if (visibility.value.zeroAxis) {
    zeroAxisPriceLine = histogramSeries.createPriceLine({
      price: 0,
      color: '#C3C5D8',
      lineWidth: 1,
      lineStyle: 2, // 虚线
      axisLabelVisible: false,
      title: '',
    })
  }

  // 价格线（K线图上收盘价的连接线）
  priceLineSeries = klineChart.addLineSeries({
    color: '#2962FF',
    lineWidth: 1,
    lineStyle: 0,
    visible: visibility.value.priceLabel,
    priceLineVisible: false,
    lastValueVisible: false,
    crosshairMarkerVisible: false,
  })

  // MACD 图上的金叉标记系列（使用 LineSeries 配合 markers）
  highlightMacdLineSeries = macdChart.addLineSeries({
    color: '#FFD700',
    lineWidth: 1,
    lineStyle: 2, // 虚线
    visible: false,
    priceLineVisible: false,
    lastValueVisible: false,
  })

  // 同步时间轴
  klineChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (range && macdChart) {
      macdChart.timeScale().setVisibleLogicalRange(range)
    }
  })

  macdChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (range && klineChart) {
      klineChart.timeScale().setVisibleLogicalRange(range)
    }
  })

  // 设置初始数据
  if (props.klineData && props.klineData.length > 0) {
    updateKlineData(props.klineData)
  }
  if (props.difData && props.difData.length > 0) {
    updateDifData(props.difData)
  }
  if (props.deaData && props.deaData.length > 0) {
    updateDeaData(props.deaData)
  }
  if (props.histogramData && props.histogramData.length > 0) {
    updateHistogramData(props.histogramData)
  }

  // 添加特征点标记
  if (props.features && props.features.length > 0) {
    updateFeatures(props.features)
  }

  // 设置水印
  if (props.showWatermark) {
    addWatermark()
  }

  // 数据加载完成后，滚动到最左侧
  setTimeout(() => {
    if (klineChart && props.klineData && props.klineData.length > 0) {
      // 先 fitContent 获取数据的完整范围
      klineChart.timeScale().fitContent()
      
      // 然后设置可见范围，让左边留出空白区域
      const logicalRange = klineChart.timeScale().getVisibleLogicalRange()
      if (logicalRange) {
        // 左边留出少量空白
        klineChart.timeScale().setVisibleLogicalRange({
          from: -2,
          to: logicalRange.to,
        })
      }
    }
  }, 100)

  // 响应窗口大小变化
  resizeObserver = new ResizeObserver(() => {
    resizeCharts()
  })

  if (klineContainer.value) {
    resizeObserver.observe(klineContainer.value)
  }

  performance.mark('macd-chart-init-end')
  performance.measure('macd-chart-init', 'macd-chart-init-start', 'macd-chart-init-end')

  emit('ready')
}

/**
 * 更新 K 线数据
 */
function updateKlineData(data: CandlestickData[]) {
  if (!klineSeries) return

  const formatted = data.map(d => ({
    time: d.time as any,
    open: d.open,
    high: d.high,
    low: d.low,
    close: d.close,
  }))

  klineSeries.setData(formatted)

  // 更新价格线（收盘价连接线）
  if (priceLineSeries) {
    const priceData = data.map(d => ({
      time: d.time as any,
      value: d.close,
    }))
    priceLineSeries.setData(priceData)
  }
}

/**
 * 更新 DIF 数据
 */
function updateDifData(data: LineData[]) {
  if (!difSeries) return

  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
  }))

  difSeries.setData(formatted)
}

/**
 * 更新 DEA 数据
 */
function updateDeaData(data: LineData[]) {
  if (!deaSeries) return

  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
  }))

  deaSeries.setData(formatted)
}

/**
 * 更新 MACD 柱状图数据
 */
function updateHistogramData(data: HistogramData[]) {
  if (!histogramSeries) return

  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
    color: d.color || (d.value >= 0 ? colors.value.histogramUpColor : colors.value.histogramDownColor),
  }))

  histogramSeries.setData(formatted)
}

/**
 * 获取特征点颜色
 */
function getFeatureColor(type: FeatureType): string {
  switch (type) {
    case FeatureType.GoldenCross:
    case FeatureType.DoubleGoldenCross:
      return '#FFD700'
    case FeatureType.DeathCross:
    case FeatureType.FailedGoldenCross:
      return '#FF4444'
    case FeatureType.TopDivergence:
      return '#FF6B6B'
    case FeatureType.BottomDivergence:
      return '#4ECDC4'
    case FeatureType.ZeroAxisSupport:
      return '#4CAF50'
    case FeatureType.ZeroAxisResistance:
      return '#F44336'
    case FeatureType.HistogramContraction:
      return '#5C6BC0'
    case FeatureType.HistogramExpansion:
      return '#00897B'
    case FeatureType.HistogramExpansionAboveZero:
      return '#4CAF50'
    case FeatureType.HistogramContractionAboveZero:
      return '#FF9800'
    case FeatureType.HistogramExpansionBelowZero:
      return '#F44336'
    case FeatureType.HistogramContractionBelowZero:
      return '#2962FF'
    default:
      return '#9CA3AF'
  }
}

/**
 * 获取特征点形状
 */
function getFeatureShape(type: FeatureType): 'circle' | 'arrowUp' | 'arrowDown' {
  switch (type) {
    case FeatureType.GoldenCross:
    case FeatureType.DoubleGoldenCross:
    case FeatureType.BottomDivergence:
    case FeatureType.ZeroAxisSupport:
    case FeatureType.HistogramExpansion:
    case FeatureType.HistogramExpansionAboveZero:
    case FeatureType.HistogramExpansionBelowZero:
    case FeatureType.HistogramContractionBelowZero:
      return 'arrowUp'
    case FeatureType.DeathCross:
    case FeatureType.FailedGoldenCross:
    case FeatureType.TopDivergence:
    case FeatureType.ZeroAxisResistance:
    case FeatureType.HistogramContraction:
    case FeatureType.HistogramContractionAboveZero:
      return 'arrowDown'
    default:
      return 'circle'
  }
}

/**
 * 获取特征点标签
 */
function getFeatureLabel(type: FeatureType): string {
  switch (type) {
    case FeatureType.GoldenCross:
      return '金叉'
    case FeatureType.DeathCross:
      return '死叉'
    case FeatureType.DoubleGoldenCross:
      return '二次金叉'
    case FeatureType.FailedGoldenCross:
      return '失败金叉'
    case FeatureType.TopDivergence:
      return '顶背离'
    case FeatureType.BottomDivergence:
      return '底背离'
    case FeatureType.ZeroAxisSupport:
      return '零轴支撑'
    case FeatureType.ZeroAxisResistance:
      return '零轴阻力'
    case FeatureType.HistogramContraction:
      return '柱体收缩'
    case FeatureType.HistogramExpansion:
      return '柱体放大'
    case FeatureType.HistogramExpansionAboveZero:
      return '上方柱体放大'
    case FeatureType.HistogramContractionAboveZero:
      return '上方柱体收缩'
    case FeatureType.HistogramExpansionBelowZero:
      return '下方柱体放大'
    case FeatureType.HistogramContractionBelowZero:
      return '下方柱体收缩'
    default:
      return '特征'
  }
}

/**
 * 清除所有标注线
 */
function clearAllMarkers() {
  markerLines.forEach((marker) => {
    try {
      marker.remove()
    } catch {
      // 忽略
    }
  })
  markerLines.clear()
}

/**
 * 高亮当前播放位置的附近特征点
 */
function highlightFeatureAtIndex(currentKlineIndex: number, features: Feature[]) {
  // 找到距离当前索引最近的特征点
  // 特征点的 index 现在直接是 K 线索引
  const nearbyFeature = features.find(f => {
    const distance = Math.abs(f.index - currentKlineIndex)
    return distance <= 2 // 允许 ±2 的误差
  })

  if (nearbyFeature && nearbyFeature.index !== highlightedFeatureIndex.value) {
    highlightedFeatureIndex.value = nearbyFeature.index

    // 获取特征类型对应的高亮颜色
    const color = featureTypeHighlightColors[nearbyFeature.type] || '#FFD700'

    // 实际显示高亮标记
    highlightFeature(nearbyFeature.index, color)

    // 触发动画效果
    const element = document.querySelector(`[data-feature-id="${nearbyFeature.id}"]`)
    if (element) {
      element.classList.add('feature-pulse')
      setTimeout(() => {
        element.classList.remove('feature-pulse')
      }, 1000)
    }
  }
}

/**
 * 特征点类型对应的颜色
 */
const featureTypeColors: Record<FeatureType, string> = {
  [FeatureType.GoldenCross]: '#FFD700',
  [FeatureType.DeathCross]: '#FF4444',
  [FeatureType.DoubleGoldenCross]: '#FFD700',
  [FeatureType.FailedGoldenCross]: '#FFA000',
  [FeatureType.TopDivergence]: '#FF5722',
  [FeatureType.BottomDivergence]: '#4CAF50',
  [FeatureType.ZeroAxisSupport]: '#4CAF50',
  [FeatureType.ZeroAxisResistance]: '#FF4444',
  [FeatureType.HistogramContraction]: '#F59E0B',
  [FeatureType.HistogramExpansion]: '#F59E0B',
  [FeatureType.HistogramExpansionAboveZero]: '#4CAF50',
  [FeatureType.HistogramContractionAboveZero]: '#FF9800',
  [FeatureType.HistogramExpansionBelowZero]: '#F44336',
  [FeatureType.HistogramContractionBelowZero]: '#2196F3',
}

/**
 * 更新特征点标记
 * 注意：标记只在点击高亮时显示，这里只保存特征数据
 */
function updateFeatures(features: Feature[]) {
  // 清除现有标记（标记只在高亮时显示）
  clearAllMarkers()
  // 不自动显示标记，只有点击标签时才通过 highlightFeature 显示
}

/**
 * 添加水印
 */
function addWatermark() {
  // TradingView Lightweight Charts 不直接支持水印
  // 我们通过 CSS 定位一个透明层来模拟
}

/**
 * 调整图表大小
 */
function resizeCharts() {
  // 先重新计算高度
  computeHeights()
  if (klineChart && klineContainer.value) {
    klineChart.resize(klineContainer.value.clientWidth, actualKlineHeight.value)
  }
  if (macdChart && macdContainer.value) {
    macdChart.resize(macdContainer.value.clientWidth, actualMacdHeight.value)
  }
}

/**
 * 更新可见性
 */
function updateVisibility(v: SubIndicatorVisibility) {
  if (difSeries) difSeries.applyOptions({ visible: v.dif })
  if (deaSeries) deaSeries.applyOptions({ visible: v.dea })
  if (histogramSeries) histogramSeries.applyOptions({ visible: v.histogram })
  if (priceLineSeries) priceLineSeries.applyOptions({ visible: v.priceLabel })

  // 零轴线：通过 priceLine 控制显示/隐藏
  if (v.zeroAxis && !zeroAxisPriceLine && histogramSeries) {
    zeroAxisPriceLine = histogramSeries.createPriceLine({
      price: 0,
      color: '#C3C5D8',
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: false,
      title: '',
    })
  } else if (!v.zeroAxis && zeroAxisPriceLine && histogramSeries) {
    histogramSeries.removePriceLine(zeroAxisPriceLine)
    zeroAxisPriceLine = null
  }
}

/**
 * 更新播放头位置
 */
function updatePlayhead(index: number) {
  if (!playheadSeries || !klineChart || !props.klineData) return
  
  if (index >= 0 && index < props.klineData.length) {
    const kline = props.klineData[index]
    const time = kline.time as any
    const high = kline.high
    const low = kline.low
    
    // 使用固定价格范围绘制垂直线
    const priceTop = high + (high - low) * 3
    const priceBottom = low - (high - low) * 3
    
    // 获取下一根K线的时间确保时间升序
    const nextIndex = index + 1
    const nextTime = nextIndex < props.klineData.length 
      ? props.klineData[nextIndex].time as any 
      : undefined
    
    // 设置播放头垂直线（两点必须时间升序）
    const lineData = [{ time, value: priceBottom }]
    if (nextTime) {
      lineData.push({ time: nextTime, value: priceTop })
    }
    
    playheadSeries.setData(lineData as any)
    
    // 自动滚动到当前K线位置
    klineChart.timeScale().scrollToPosition(5, false)
  }
}

/**
 * 滚动到指定K线位置
 */
function scrollToPosition(index: number) {
  if (klineChart) {
    klineChart.timeScale().scrollToPosition(index, true)
  }
}

/**
 * 滚动到特征点位置并高亮
 * @param klineIndex - 特征点在 K 线数据中的索引
 */
function scrollToFeature(klineIndex: number) {
  if (!klineChart || !props.klineData || props.klineData.length === 0) return

  if (klineIndex < 0 || klineIndex >= props.klineData.length) return
  
  const kline = props.klineData[klineIndex]
  if (!kline) return

  // 获取当前可见逻辑范围
  const logicalRange = klineChart.timeScale().getVisibleLogicalRange()
  
  // 计算目标位置：保持当前可见范围的大小，将目标索引居中显示
  if (logicalRange) {
    const visibleBars = logicalRange.to - logicalRange.from
    const targetFrom = klineIndex - Math.floor(visibleBars / 2)
    
    klineChart.timeScale().setVisibleLogicalRange({
      from: Math.max(0, targetFrom),
      to: Math.max(0, targetFrom) + visibleBars,
    })
  } else {
    // 如果没有可见范围，滚动到目标位置
    klineChart.timeScale().scrollToPosition(klineIndex, true)
  }

  // 获取特征类型以确定高亮颜色
  const feature = props.features?.find(f => f.index === klineIndex)
  const color = feature ? (featureTypeHighlightColors[feature.type] || '#FFD700') : '#FFD700'

  // 判断是否为金叉类型（包括 GoldenCross、DoubleGoldenCross 和 FailedGoldenCross）
  const featureType = feature?.type
  const isGoldenCrossType = featureType === FeatureType.GoldenCross || featureType === FeatureType.DoubleGoldenCross || featureType === FeatureType.FailedGoldenCross

  // 高亮显示
  highlightFeature(klineIndex, color, isGoldenCrossType)
}

/**
 * 高亮指定位置的特征点 - 使用 Markers 标记
 */
function highlightFeature(klineIndex: number, color: string = '#FFD700', highlightAllSameType: boolean = false) {
  if (!klineSeries || !props.klineData || props.klineData.length === 0) return

  // 获取对应K线的数据
  const kline = props.klineData[klineIndex]
  if (!kline) return

  // 检查当前特征类型
  const currentFeature = props.features?.find(f => f.index === klineIndex)
  const featureType = currentFeature?.type

  // 需要高亮的索引列表
  let indicesToHighlight: number[] = [klineIndex]

  // 如果需要高亮所有同类特征点（如所有金叉）
  if (highlightAllSameType && featureType && props.features) {
    // 高亮所有同类特征点
    const sameTypeFeatures = props.features.filter(f => f.type === featureType)
    indicesToHighlight = sameTypeFeatures.map(f => f.index)

    // 如果是二次金叉(DoubleGoldenCross)，同时也显示第一次金叉(GoldenCross)
    if (featureType === FeatureType.DoubleGoldenCross) {
      const firstGoldenCrossFeatures = props.features.filter(f => f.type === FeatureType.GoldenCross)
      // 合并索引，去重
      const allIndices = [...indicesToHighlight, ...firstGoldenCrossFeatures.map(f => f.index)]
      indicesToHighlight = [...new Set(allIndices)]
    }

    // 如果是失败金叉(FailedGoldenCross)，同时显示关联的金叉(GoldenCross)
    if (featureType === FeatureType.FailedGoldenCross) {
      const goldenCrossFeatures = props.features.filter(f => f.type === FeatureType.GoldenCross)
      const allIndices = [...indicesToHighlight, ...goldenCrossFeatures.map(f => f.index)]
      indicesToHighlight = [...new Set(allIndices)]
    }

    // 确保索引按时间升序排列（lightweight-charts 要求 markers 时间必须升序）
    indicesToHighlight.sort((a, b) => a - b)
  }

  // 保存所有高亮的索引
  allHighlightedIndices.value = indicesToHighlight

  // 获取每个索引对应的特征类型
  const indexToFeature = new Map(props.features?.map(f => [f.index, f]) || [])

  // 创建 K 线图上所有高亮点的 markers（使用星星）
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

  klineSeries.setMarkers(markers)

  // 不使用 histogramSeries.update() 来高亮 MACD 柱
  // update() 只能更新最新数据点，不能更新历史数据
  // 改用垂直线来标记 MACD 图上的金叉位置

  // 在 MACD 图的 DIF/DEA 交点处添加星星标记
  // 使用 histogramSeries 的 markers 功能（不会受时间轴间距影响）
  if (histogramSeries && props.difData && props.deaData) {
    const macdMarkers: any[] = indicesToHighlight.map((idx) => {
      if (idx >= props.difData!.length || idx >= props.deaData!.length) return null
      const difData = props.difData![idx]
      return {
        time: difData.time as any,
        position: 'aboveBar',
        color: color,
        shape: 'arrowUp',
        text: '★',
        size: 2,
      }
    }).filter(Boolean)
    histogramSeries.setMarkers(macdMarkers)
  }

  // 更新当前高亮索引
  highlightedFeatureIndex.value = klineIndex
}

/**
 * 清除高亮
 */
function clearHighlight() {
  // 清除 K 线标记
  if (klineSeries) {
    klineSeries.setMarkers([])
  }

  // 清除 MACD 图上的金叉标记
  if (histogramSeries) {
    histogramSeries.setMarkers([])
  }

  // 清除 MACD 图上的动态标记线
  if (macdChart) {
    macdCrossLineSeriesList.forEach(series => {
      try { macdChart!.removeSeries(series) } catch {}
    })
    macdCrossLineSeriesList.length = 0
  }

  // 清除 DIF/DEA 线上的标记
  if (difSeries) {
    difSeries.setMarkers([])
  }
  if (deaSeries) {
    deaSeries.setMarkers([])
  }

  // 清除高亮线
  if (highlightLineSeries) {
    highlightLineSeries.setData([])
    highlightLineSeries.applyOptions({ visible: false })
  }

  if (highlightMacdLineSeries) {
    highlightMacdLineSeries.setData([])
    highlightMacdLineSeries.applyOptions({ visible: false })
  }

  highlightedFeatureIndex.value = null
  allHighlightedIndices.value = []
}

/**
 * 特征类型对应的高亮颜色
 */
const featureTypeHighlightColors: Record<string, string> = {
  [FeatureType.GoldenCross]: '#FFD700',
  [FeatureType.DeathCross]: '#EF4444',
  [FeatureType.TopDivergence]: '#FFD700',
  [FeatureType.BottomDivergence]: '#10B981',
  [FeatureType.ZeroAxisSupport]: '#10B981',
  [FeatureType.ZeroAxisResistance]: '#EF4444',
  [FeatureType.HistogramContraction]: '#F59E0B',
  [FeatureType.HistogramExpansion]: '#F59E0B',
  [FeatureType.HistogramExpansionAboveZero]: '#4CAF50',
  [FeatureType.HistogramContractionAboveZero]: '#FF9800',
  [FeatureType.HistogramExpansionBelowZero]: '#F44336',
  [FeatureType.HistogramContractionBelowZero]: '#2962FF',
  [FeatureType.DoubleGoldenCross]: '#FFD700',
  [FeatureType.FailedGoldenCross]: '#EF4444',
}

/**
 * 销毁图表
 */
function destroyCharts() {
  resizeObserver?.disconnect()

  if (klineChart) {
    klineChart.remove()
    klineChart = null
    klineSeries = null
    playheadSeries = null
    highlightLineSeries = null
    priceLineSeries = null
  }

  if (macdChart) {
    macdChart.remove()
    macdChart = null
    difSeries = null
    deaSeries = null
    histogramSeries = null
    zeroAxisPriceLine = null
    highlightMacdLineSeries = null
  }
}

// 监听属性变化
watch(() => props.klineData, (newData) => {
  if (newData && newData.length > 0) {
    updateKlineData(newData)
  }
})

watch(() => props.difData, (newData) => {
  if (newData && newData.length > 0) {
    updateDifData(newData)
  }
})

watch(() => props.deaData, (newData) => {
  if (newData && newData.length > 0) {
    updateDeaData(newData)
  }
})

watch(() => props.histogramData, (newData) => {
  if (newData && newData.length > 0) {
    updateHistogramData(newData)
  }
})

watch(() => props.features, (newFeatures) => {
  if (newFeatures && newFeatures.length > 0) {
    updateFeatures(newFeatures)
  }
}, { deep: true })

watch(() => props.visibility, (newVisibility) => {
  if (newVisibility) {
    updateVisibility(newVisibility)
  }
}, { deep: true })

watch(() => props.currentIndex, (newIndex) => {
  // 高亮当前播放位置附近的特征点
  if (props.features && props.features.length > 0) {
    highlightFeatureAtIndex(newIndex, props.features)
  }
  // 更新播放头位置
  updatePlayhead(newIndex)
}, { immediate: true })

watch(() => props.isPlaying, (playing) => {
  // 播放/暂停时显示/隐藏播放头
  if (playheadSeries) {
    playheadSeries.applyOptions({ visible: playing })
  }
  if (playing && props.klineData && props.klineData.length > 0) {
    updatePlayhead(props.currentIndex || 0)
  }
})

// 生命周期
onMounted(() => {
  initCharts()
})

onUnmounted(() => {
  destroyCharts()
})

// 暴露方法
defineExpose({
  updateKlineData,
  updateDifData,
  updateDeaData,
  updateHistogramData,
  updateFeatures,
  updateVisibility,
  resizeCharts,
  destroyCharts,
  scrollToPosition,
  scrollToFeature,
  highlightFeature,
  clearHighlight,
})
</script>

<template>
  <div ref="chartContainer" class="macd-chart-container">
    <!-- K 线图表区域 -->
    <div
      ref="klineContainer"
      class="kline-chart"
      :style="{ height: `${actualKlineHeight}px` }"
    />

    <!-- MACD 指标图表区域 -->
    <div
      ref="macdContainer"
      class="macd-chart"
      :style="{ height: `${actualMacdHeight}px` }"
    />

    <!-- 水印 -->
    <div v-if="showWatermark" class="watermark">
      {{ WATERMARK_TEXT }}
    </div>
  </div>
</template>

<style scoped>
.macd-chart-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: v-bind('colors.backgroundColor');
  border-radius: 8px;
  overflow: hidden;
}

.kline-chart {
  width: 100%;
}

.macd-chart {
  width: 100%;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.watermark {
  position: absolute;
  bottom: calc(v-bind('macdHeight') + 16px);
  right: 12px;
  font-size: 12px;
  color: v-bind('colors.watermarkColor');
  pointer-events: none;
  user-select: none;
  z-index: 10;
}


.feature-badge {
  padding: 2px 8px;
  font-size: 11px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
}

.feature-badge.golden_cross,
.feature-badge.double_golden_cross {
  background: rgba(255, 215, 0, 0.3);
  border: 1px solid #FFD700;
}

.feature-badge.death_cross,
.feature-badge.failed_golden_cross {
  background: rgba(255, 68, 68, 0.3);
  border: 1px solid #FF4444;
}

.feature-badge.top_divergence {
  background: rgba(255, 107, 107, 0.3);
  border: 1px solid #FF6B6B;
}

.feature-badge.bottom_divergence {
  background: rgba(78, 205, 196, 0.3);
  border: 1px solid #4ECDC4;
}

.feature-badge.zero_axis_support {
  background: rgba(76, 175, 80, 0.3);
  border: 1px solid #4CAF50;
}

.feature-badge.zero_axis_resistance {
  background: rgba(244, 67, 54, 0.3);
  border: 1px solid #F44336;
}

.feature-badge.histogram_contraction {
  background: rgba(156, 39, 176, 0.3);
  border: 1px solid rgba(92, 107, 192, 0.4);
}

.feature-badge.histogram_expansion {
  background: rgba(0, 188, 212, 0.3);
  border: 1px solid #00BCD4;
}

.feature-badge.histogram_expansion_above_zero {
  background: rgba(76, 175, 80, 0.3);
  border: 1px solid #4CAF50;
}

.feature-badge.histogram_contraction_above_zero {
  background: rgba(255, 152, 0, 0.3);
  border: 1px solid #FF9800;
}

.feature-badge.histogram_expansion_below_zero {
  background: rgba(244, 67, 54, 0.3);
  border: 1px solid #F44336;
}

.feature-badge.histogram_contraction_below_zero {
  background: rgba(41, 98, 255, 0.15);
  border: 1px solid rgba(41, 98, 255, 0.4);
}

/* 当前高亮的特征点 */
.feature-badge.active {
  transform: scale(1.1);
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.6);
  animation: feature-glow 1.5s ease-in-out infinite;
}

/* 特征点脉冲动画 */
.feature-badge.feature-pulse {
  animation: feature-pulse 0.5s ease-out;
}

@keyframes feature-glow {
  0%, 100% {
    box-shadow: 0 0 8px rgba(255, 215, 0, 0.4);
  }
  50% {
    box-shadow: 0 0 16px rgba(255, 215, 0, 0.8);
  }
}

@keyframes feature-pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

/* 特征点列表过渡动画 */
.feature-list-enter-active,
.feature-list-leave-active {
  transition: all 0.3s ease;
}

.feature-list-enter-from,
.feature-list-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 播放头指示器 */
.playhead-indicator {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(to bottom, #2962FF, rgba(41, 98, 255, 0.3));
  pointer-events: none;
  z-index: 20;
  transition: left 0.1s ease;
}

.playhead-indicator::before {
  content: '';
  position: absolute;
  top: 0;
  left: -4px;
  width: 10px;
  height: 10px;
  background: linear-gradient(135deg, #0049DB, #2962FF);
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(0, 73, 219, 0.5);
}

/* 隐藏 TradingView logo */
:deep(.tv-attr-logo),
:deep([class*="tv-attr-logo"]),
:deep(.tv-chart-logo) {
  display: none !important;
}
</style>
