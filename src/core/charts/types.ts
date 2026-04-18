export interface CandlestickData {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export interface BarData {
  time: string
  open: number
  high: number
  low: number
  close: number
}

export interface LineData {
  time: string
  value: number
}

export interface HistogramData {
  time: string
  value: number
  color?: string
}

export interface ChartConfig {
  theme: 'dark' | 'light'
  width: number
  height: number
  watermarkText?: string
  showRiskDisclaimer?: boolean
  performanceMarksEnabled?: boolean
}

export interface IndicatorConfig {
  type: 'ma' | 'macd' | 'kdj' | 'rsi' | 'bollinger'
  params: Record<string, number>
  visible: boolean
}

export interface ChartInstance {
  id: string
  type: 'candlestick' | 'line' | 'bar' | 'histogram'
  config: ChartConfig
  createdAt: Date
}

export interface ChartManagerOptions {
  container: HTMLElement
  config: ChartConfig
}
