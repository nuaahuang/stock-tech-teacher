import { createChart, IChartApi, ISeriesApi, CandlestickData as LWCandlestickData, LineData as LWLineData, HistogramData as LWHistogramData } from 'lightweight-charts'
import type { ChartConfig, CandlestickData, LineData, HistogramData } from './types'

export function createChartInstance(
  container: HTMLElement,
  config: ChartConfig
): IChartApi {
  performance.mark('chart-creation-start')

  const chart = createChart(container, {
    width: config.width,
    height: config.height,
    layout: {
      background: { color: config.theme === 'dark' ? '#1a1a2e' : '#ffffff' },
      textColor: config.theme === 'dark' ? '#e0e0e0' : '#333333',
    },
    grid: {
      vertLines: { color: 'rgba(255, 255, 255, 0.1)' },
      horzLines: { color: 'rgba(255, 255, 255, 0.1)' },
    },
    crosshair: {
      mode: 1,
    },
    rightPriceScale: {
      borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    timeScale: {
      borderColor: 'rgba(255, 255, 255, 0.2)',
      timeVisible: true,
      secondsVisible: false,
    },
  })

  performance.mark('chart-creation-end')
  performance.measure('chart-creation', 'chart-creation-start', 'chart-creation-end')

  return chart
}

export function addCandlestickSeries(
  chart: IChartApi,
  data: CandlestickData[]
): ISeriesApi<'Candlestick'> {
  const series = chart.addCandlestickSeries({
    upColor: '#26a69a',
    downColor: '#ef5350',
    borderUpColor: '#26a69a',
    borderDownColor: '#ef5350',
    wickUpColor: '#26a69a',
    wickDownColor: '#ef5350',
  })

  const formattedData: LWCandlestickData[] = data.map(d => ({
    time: d.time as any,
    open: d.open,
    high: d.high,
    low: d.low,
    close: d.close,
  }))

  series.setData(formattedData)
  return series
}

export function addLineSeries(
  chart: IChartApi,
  data: LineData[],
  options?: { color?: string; lineWidth?: 1 | 2 | 3 | 4 }
): ISeriesApi<'Line'> {
  const series = chart.addLineSeries({
    color: options?.color || '#2196f3',
    lineWidth: (options?.lineWidth || 2) as 1 | 2 | 3 | 4,
  })

  const formattedData: LWLineData[] = data.map(d => ({
    time: d.time as any,
    value: d.value,
  }))

  series.setData(formattedData)
  return series
}

export function addHistogramSeries(
  chart: IChartApi,
  data: HistogramData[],
  options?: { color?: string }
): ISeriesApi<'Histogram'> {
  const series = chart.addHistogramSeries({
    color: options?.color || '#808080',
  })

  const formattedData: LWHistogramData[] = data.map(d => ({
    time: d.time as any,
    value: d.value,
    color: d.color,
  }))

  series.setData(formattedData)
  return series
}

export function resizeChart(chart: IChartApi, width: number, height: number): void {
  performance.mark('chart-resize-start')
  chart.resize(width, height)
  performance.mark('chart-resize-end')
  performance.measure('chart-resize', 'chart-resize-start', 'chart-resize-end')
}
