import type { CandlestickData } from '../charts/types'
import { calculateSMA, calculateEMA, calculateWMA } from './ma'
import { calculateMACD } from './macd'

export type IndicatorType = 'sma' | 'ema' | 'wma' | 'macd' | 'bollinger' | 'rsi' | 'kdj'

export interface IndicatorParams {
  sma?: { period: number }
  ema?: { period: number }
  wma?: { period: number }
  macd?: { fast: number; slow: number; signal: number }
  bollinger?: { period: number; stdDev: number }
  rsi?: { period: number }
  kdj?: { period: number; k: number; d: number }
}

export interface IndicatorOutput {
  type: IndicatorType
  params: Record<string, number>
  data: any
}

export function calculateIndicator(
  type: IndicatorType,
  data: CandlestickData[],
  params: IndicatorParams
): IndicatorOutput | null {
  performance.mark(`indicator-${type}-start`)

  let result: IndicatorOutput | null = null

  switch (type) {
    case 'sma': {
      const period = params.sma?.period || 20
      const values = calculateSMA(data, period)
      result = { type, params: { period }, data: values }
      break
    }

    case 'ema': {
      const period = params.ema?.period || 20
      const values = calculateEMA(data, period)
      result = { type, params: { period }, data: values }
      break
    }

    case 'wma': {
      const period = params.wma?.period || 20
      const values = calculateWMA(data, period)
      result = { type, params: { period }, data: values }
      break
    }

    case 'macd': {
      const fast = params.macd?.fast || 12
      const slow = params.macd?.slow || 26
      const signal = params.macd?.signal || 9
      const values = calculateMACD(data, { fastPeriod: fast, slowPeriod: slow, signalPeriod: signal })
      result = { type, params: { fast, slow, signal }, data: values }
      break
    }

    default:
      console.warn(`Indicator type '${type}' not implemented yet`)
      result = null
  }

  performance.mark(`indicator-${type}-end`)
  performance.measure(`indicator-${type}`, `indicator-${type}-start`, `indicator-${type}-end`)

  return result
}
