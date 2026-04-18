import type { CandlestickData, LineData } from '../charts/types'

export interface IndicatorResult {
  values: LineData[]
  name: string
  params: Record<string, number>
}

export function calculateSMA(data: CandlestickData[], period: number): LineData[] {
  if (data.length < period) return []

  const result: LineData[] = []

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close
    }
    result.push({
      time: data[i].time,
      value: Number((sum / period).toFixed(2)),
    })
  }

  return result
}

export function calculateEMA(data: CandlestickData[], period: number): LineData[] {
  if (data.length < period) return []

  const multiplier = 2 / (period + 1)
  const result: LineData[] = []

  let sma = 0
  for (let i = 0; i < period; i++) {
    sma += data[i].close
  }
  sma /= period

  result.push({
    time: data[period - 1].time,
    value: Number(sma.toFixed(2)),
  })

  for (let i = period; i < data.length; i++) {
    const ema = (data[i].close - sma) * multiplier + sma
    sma = ema
    result.push({
      time: data[i].time,
      value: Number(ema.toFixed(2)),
    })
  }

  return result
}

export function calculateWMA(data: CandlestickData[], period: number): LineData[] {
  if (data.length < period) return []

  const result: LineData[] = []
  const denominator = (period * (period + 1)) / 2

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close * (period - j)
    }
    result.push({
      time: data[i].time,
      value: Number((sum / denominator).toFixed(2)),
    })
  }

  return result
}
