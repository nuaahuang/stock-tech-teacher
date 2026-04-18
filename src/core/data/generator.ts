import type { CandlestickData } from '../charts/types'

export interface GeneratorOptions {
  startPrice?: number
  volatility?: number
  trend?: 'up' | 'down' | 'sideways'
  bars?: number
  interval?: string
}

export function generateMockCandlestickData(options: GeneratorOptions = {}): CandlestickData[] {
  const {
    startPrice = 100,
    volatility = 0.02,
    trend = 'sideways',
    bars = 100,
    interval = '1D',
  } = options

  performance.mark('data-generation-start')

  const data: CandlestickData[] = []
  let currentPrice = startPrice
  let currentTime = new Date()

  for (let i = 0; i < bars; i++) {
    const trendBias = trend === 'up' ? 0.001 : trend === 'down' ? -0.001 : 0
    const change = (Math.random() - 0.5) * 2 * volatility * currentPrice + trendBias * currentPrice

    const open = currentPrice
    const close = currentPrice + change
    const high = Math.max(open, close) + Math.random() * volatility * currentPrice * 0.5
    const low = Math.min(open, close) - Math.random() * volatility * currentPrice * 0.5
    const volume = Math.floor(Math.random() * 1000000) + 100000

    data.push({
      time: formatTime(currentTime, interval),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    })

    currentPrice = close
    currentTime = addInterval(currentTime, interval)
  }

  performance.mark('data-generation-end')
  performance.measure('data-generation', 'data-generation-start', 'data-generation-end')

  return data
}

function formatTime(date: Date, interval: string): string {
  switch (interval) {
    case '1m':
    case '5m':
    case '15m':
    case '30m':
    case '1h':
    case '2h':
    case '4h':
    case '6h':
    case '8h':
    case '12h':
      return date.toISOString().slice(0, 16)
    case '1D':
    case '1W':
    case '1M':
      return date.toISOString().slice(0, 10)
    default:
      return date.toISOString().slice(0, 10)
  }
}

function addInterval(date: Date, interval: string): Date {
  const result = new Date(date)

  switch (interval) {
    case '1m':
      result.setMinutes(result.getMinutes() + 1)
      break
    case '5m':
      result.setMinutes(result.getMinutes() + 5)
      break
    case '15m':
      result.setMinutes(result.getMinutes() + 15)
      break
    case '30m':
      result.setMinutes(result.getMinutes() + 30)
      break
    case '1h':
      result.setHours(result.getHours() + 1)
      break
    case '2h':
      result.setHours(result.getHours() + 2)
      break
    case '4h':
      result.setHours(result.getHours() + 4)
      break
    case '6h':
      result.setHours(result.getHours() + 6)
      break
    case '8h':
      result.setHours(result.getHours() + 8)
      break
    case '12h':
      result.setHours(result.getHours() + 12)
      break
    case '1D':
      result.setDate(result.getDate() + 1)
      break
    case '1W':
      result.setDate(result.getDate() + 7)
      break
    case '1M':
      result.setMonth(result.getMonth() + 1)
      break
  }

  return result
}

export function generateVolumeData(count: number): number[] {
  return Array.from({ length: count }, () =>
    Math.floor(Math.random() * 1000000) + 100000
  )
}
