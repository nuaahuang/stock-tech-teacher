import type { CandlestickData, LineData, HistogramData } from '../charts/types'

export interface MACDResult {
  macd: LineData[]
  signal: LineData[]
  histogram: HistogramData[]
}

function calculateEMAByPrice(prices: number[], period: number): number[] {
  if (prices.length < period) return []

  const multiplier = 2 / (period + 1)
  const result: number[] = []

  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += prices[i]
  }
  let ema = sum / period
  result.push(ema)

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema
    result.push(ema)
  }

  return result
}

export function calculateMACD(
  data: CandlestickData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult {
  if (data.length < slowPeriod) {
    return { macd: [], signal: [], histogram: [] }
  }

  performance.mark('macd-calculation-start')

  const closePrices = data.map(d => d.close)

  const fastEMA = calculateEMAByPrice(closePrices, fastPeriod)
  const slowEMA = calculateEMAByPrice(closePrices, slowPeriod)

  const offset = slowPeriod - fastPeriod
  const macdLine: number[] = []
  for (let i = 0; i < slowEMA.length; i++) {
    macdLine.push(fastEMA[i + offset] - slowEMA[i])
  }

  const signalLine = calculateEMAByPrice(macdLine, signalPeriod)

  const signalOffset = signalPeriod - 1
  const histogram: HistogramData[] = []
  const macdResult: LineData[] = []
  const signalResult: LineData[] = []

  for (let i = 0; i < signalLine.length; i++) {
    const macdIndex = i + signalOffset
    const macdTime = data[macdIndex + slowPeriod - 1].time
    const macdValue = macdLine[macdIndex]
    const signalValue = signalLine[i]

    macdResult.push({
      time: macdTime,
      value: Number(macdValue.toFixed(4)),
    })

    signalResult.push({
      time: macdTime,
      value: Number(signalValue.toFixed(4)),
    })

    histogram.push({
      time: macdTime,
      value: Number((macdValue - signalValue).toFixed(4)),
      color: macdValue >= signalValue ? '#26a69a' : '#ef5350',
    })
  }

  performance.mark('macd-calculation-end')
  performance.measure('macd-calculation', 'macd-calculation-start', 'macd-calculation-end')

  return {
    macd: macdResult,
    signal: signalResult,
    histogram,
  }
}
