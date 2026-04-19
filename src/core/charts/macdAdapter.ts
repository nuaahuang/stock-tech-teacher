/**
 * MACD 图表组合组件
 * 整合 K线图表和 MACD 指标图表
 */

import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts'
import type { CandlestickData, LineData, HistogramData } from '../charts/types'
import type {
  MACDChartColors,
  SubIndicatorVisibility,
  MACDChartTheme,
  Feature,
} from './types'
import { FeatureType } from './types'
import { DARK_THEME_COLORS, LIGHT_THEME_COLORS } from './types'

export interface MACDChartOptions {
  container: HTMLElement
  theme?: MACDChartTheme
  colors?: Partial<MACDChartColors>
  klineHeight?: number
  macdHeight?: number
  visibility?: SubIndicatorVisibility
}

export interface MACDChartInstance {
  chart: IChartApi
  klineSeries: ISeriesApi<'Candlestick'>
  difSeries: ISeriesApi<'Line'>
  deaSeries: ISeriesApi<'Line'>
  histogramSeries: ISeriesApi<'Histogram'>
  priceSeries: ISeriesApi<'Line'>
}

const DEFAULT_OPTIONS: Required<Omit<MACDChartOptions, 'container'>> = {
  theme: 'dark',
  colors: DARK_THEME_COLORS,
  klineHeight: 300,
  macdHeight: 150,
  visibility: {
    dif: true,
    dea: true,
    histogram: true,
    zeroAxis: true,
    priceLabel: false,
  },
}

export function createMACDChart(options: MACDChartOptions): MACDChartInstance {
  const { container, theme = 'dark', colors = {} } = options
  const mergedColors = { ...(theme === 'dark' ? DARK_THEME_COLORS : LIGHT_THEME_COLORS), ...colors }

  // 主图表（K线）
  const chart = createChart(container, {
    width: container.clientWidth,
    height: options.klineHeight || DEFAULT_OPTIONS.klineHeight,
    layout: {
      background: { color: mergedColors.backgroundColor },
      textColor: mergedColors.textColor,
    },
    grid: {
      vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
      horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
    },
    crosshair: {
      mode: 1,
    },
    rightPriceScale: {
      borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    timeScale: {
      borderColor: 'rgba(255, 255, 255, 0.1)',
      timeVisible: true,
      secondsVisible: false,
    },
  })

  // K线系列
  const klineSeries = chart.addCandlestickSeries({
    upColor: mergedColors.histogramUpColor,
    downColor: mergedColors.histogramDownColor,
    borderUpColor: mergedColors.histogramUpColor,
    borderDownColor: mergedColors.histogramDownColor,
    wickUpColor: mergedColors.histogramUpColor,
    wickDownColor: mergedColors.histogramDownColor,
  })

  // 价格线系列（可选）
  const priceSeries = chart.addLineSeries({
    color: mergedColors.priceColor,
    lineWidth: 1,
    visible: options.visibility?.priceLabel ?? false,
  })

  // MACD 子图表
  const macdChart = createChart(container, {
    width: container.clientWidth,
    height: options.macdHeight || DEFAULT_OPTIONS.macdHeight,
    layout: {
      background: { color: mergedColors.backgroundColor },
      textColor: mergedColors.textColor,
    },
    grid: {
      vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
      horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
    },
    rightPriceScale: {
      borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    timeScale: {
      borderColor: 'rgba(255, 255, 255, 0.1)',
      timeVisible: true,
      secondsVisible: false,
    },
  })

  // DIF 线系列
  const difSeries = macdChart.addLineSeries({
    color: mergedColors.difColor,
    lineWidth: 2,
    visible: options.visibility?.dif ?? true,
  })

  // DEA 线系列
  const deaSeries = macdChart.addLineSeries({
    color: mergedColors.deaColor,
    lineWidth: 2,
    visible: options.visibility?.dea ?? true,
  })

  // MACD 柱状图系列
  const histogramSeries = macdChart.addHistogramSeries({
    color: mergedColors.histogramUpColor,
    visible: options.visibility?.histogram ?? true,
  })

  // 同步两个图表的时间轴
  chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (range) {
      macdChart.timeScale().setVisibleLogicalRange(range)
    }
  })

  macdChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (range) {
      chart.timeScale().setVisibleLogicalRange(range)
    }
  })

  return {
    chart,
    klineSeries,
    difSeries,
    deaSeries,
    histogramSeries,
    priceSeries,
  }
}

/**
 * 设置 K 线数据
 */
export function setKlineData(
  instance: MACDChartInstance,
  data: CandlestickData[]
): void {
  const formatted = data.map(d => ({
    time: d.time as any,
    open: d.open,
    high: d.high,
    low: d.low,
    close: d.close,
  }))

  instance.klineSeries.setData(formatted)
}

/**
 * 设置 DIF 线数据
 */
export function setDifData(
  instance: MACDChartInstance,
  data: LineData[]
): void {
  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
  }))

  instance.difSeries.setData(formatted)
}

/**
 * 设置 DEA 线数据
 */
export function setDeaData(
  instance: MACDChartInstance,
  data: LineData[]
): void {
  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
  }))

  instance.deaSeries.setData(formatted)
}

/**
 * 设置 MACD 柱状图数据
 */
export function setHistogramData(
  instance: MACDChartInstance,
  data: HistogramData[],
  colors?: { up: string; down: string }
): void {
  const formatted = data.map(d => ({
    time: d.time as any,
    value: d.value,
    color: d.color || (d.value >= 0 ? colors?.up || '#26a69a' : colors?.down || '#ef5350'),
  }))

  instance.histogramSeries.setData(formatted)
}

/**
 * 添加特征点标记
 */
export function addFeatureMarkers(
  instance: MACDChartInstance,
  features: Feature[],
  chartType: 'kline' | 'macd'
): void {
  const series = chartType === 'kline' ? instance.klineSeries : instance.histogramSeries

  features.forEach(feature => {
    let color = '#FFD700' // 金色
    let shape: 'circle' | 'arrowUp' | 'arrowDown' = 'circle'

    switch (feature.type) {
      case FeatureType.GoldenCross:
      case FeatureType.DoubleGoldenCross:
        color = '#FFD700'
        shape = 'arrowUp'
        break
      case FeatureType.DeathCross:
        color = '#FF4444'
        shape = 'arrowDown'
        break
      case FeatureType.TopDivergence:
        color = '#FF6B6B'
        shape = 'arrowDown'
        break
      case FeatureType.BottomDivergence:
        color = '#4ECDC4'
        shape = 'arrowUp'
        break
      default:
        color = '#888888'
        shape = 'circle'
    }

    series.createMarker({
      time: feature.time as any,
      position: 'aboveBar',
      color,
      shape,
      text: feature.description,
    })
  })
}

/**
 * 更新子指标可见性
 */
export function updateVisibility(
  instance: MACDChartInstance,
  visibility: SubIndicatorVisibility
): void {
  instance.difSeries.applyOptions({ visible: visibility.dif })
  instance.deaSeries.applyOptions({ visible: visibility.dea })
  instance.histogramSeries.applyOptions({ visible: visibility.histogram })
  instance.priceSeries.applyOptions({ visible: visibility.priceLabel })
}

/**
 * 销毁图表实例
 */
export function destroyMACDChart(instance: MACDChartInstance): void {
  instance.klineSeries = null as any
  instance.difSeries = null as any
  instance.deaSeries = null as any
  instance.histogramSeries = null as any
  instance.priceSeries = null as any
  instance.chart.remove()
}

/**
 * 导出图表为图片
 */
export function exportChartAsImage(
  instance: MACDChartInstance
): Promise<string> {
  return instance.chart.takeScreenshot()
}
