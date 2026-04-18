import type { CandlestickData, LineData } from '../charts/types'

export interface NormalizedData {
  prices: CandlestickData[]
  volumes: number[]
  timestamps: string[]
}

export function normalizeCandlestickData(data: CandlestickData[]): NormalizedData {
  performance.mark('data-normalization-start')

  const result: NormalizedData = {
    prices: data,
    volumes: data.map(d => d.volume || 0),
    timestamps: data.map(d => d.time),
  }

  performance.mark('data-normalization-end')
  performance.measure('data-normalization', 'data-normalization-start', 'data-normalization-end')

  return result
}

export function convertToLineData(
  data: CandlestickData[],
  field: 'open' | 'high' | 'low' | 'close'
): LineData[] {
  return data.map(d => ({
    time: d.time,
    value: d[field],
  }))
}

export function calculatePriceChange(data: CandlestickData[]): {
  changes: number[]
  percentages: number[]
} {
  const changes: number[] = []
  const percentages: number[] = []

  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close
    const percentage = (change / data[i - 1].close) * 100

    changes.push(Number(change.toFixed(2)))
    percentages.push(Number(percentage.toFixed(2)))
  }

  return { changes, percentages }
}

export function resampleData(
  data: CandlestickData[],
  interval: '1m' | '5m' | '15m' | '1h' | '1D'
): CandlestickData[] {
  if (interval === '1m') return data

  const buckets = new Map<string, CandlestickData[]>()

  for (const candle of data) {
    const key = getBucketKey(candle.time, interval)
    const bucket = buckets.get(key) || []
    bucket.push(candle)
    buckets.set(key, bucket)
  }

  const resampled: CandlestickData[] = []

  for (const candles of buckets.values()) {
    if (candles.length === 0) continue

    resampled.push({
      time: candles[0].time,
      open: candles[0].open,
      high: Math.max(...candles.map(c => c.high)),
      low: Math.min(...candles.map(c => c.low)),
      close: candles[candles.length - 1].close,
      volume: candles.reduce((sum, c) => sum + (c.volume || 0), 0),
    })
  }

  return resampled
}

function getBucketKey(time: string, interval: string): string {
  const date = new Date(time)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')

  switch (interval) {
    case '5m':
      return `${year}-${month}-${day} ${hour}:${Math.floor(date.getMinutes() / 5) * 5}`
    case '15m':
      return `${year}-${month}-${day} ${hour}:${Math.floor(date.getMinutes() / 15) * 15}`
    case '1h':
      return `${year}-${month}-${day} ${hour}:00`
    case '1D':
      return `${year}-${month}-${day}`
    default:
      return time
  }
}
