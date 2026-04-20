// EMA 指标计算函数

import { DEFAULT_EMA_PARAMS } from '../ema/types'

/**
 * 计算 EMA（指数移动平均）
 * @param prices 价格数组
 * @param period 周期
 * @returns EMA 数组
 */
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = []
  
  // 初始值使用 SMA
  const sma = prices.slice(0, period).reduce((sum, price) => sum + price, 0) / period
  ema.push(sma)
  
  const multiplier = 2 / (period + 1)
  
  for (let i = period; i < prices.length; i++) {
    const currentEMA = (prices[i] - ema[i - period]) * multiplier + ema[i - period]
    ema.push(currentEMA)
  }
  
  // 填充前 period-1 个值为 0
  const result: number[] = Array(period - 1).fill(0)
  result.push(...ema)
  return result
}

/**
 * 计算 EMA 斜率
 * @param ema EMA 数组
 * @param periods 计算周期
 * @returns 斜率值
 */
export function calculateEMASlope(ema: number[], periods: number = 5): number {
  if (ema.length < periods) return 0
  const start = ema.length - periods
  const end = ema.length - 1
  return (ema[end] - ema[start]) / periods
}

/**
 * 检测背离
 * @param prices 价格数组
 * @param ema EMA 数组
 * @param lookback 回顾周期
 * @returns 是否存在背离
 */
export function detectDivergence(prices: number[], ema: number[], lookback: number = 20): boolean {
  if (prices.length < lookback || ema.length < lookback) return false
  
  const recentHigh = Math.max(...prices.slice(-lookback))
  const recentHighIndex = prices.slice(-lookback).indexOf(recentHigh) + prices.length - lookback
  
  const emaRecentHigh = Math.max(...ema.slice(-lookback))
  const emaRecentHighIndex = ema.slice(-lookback).indexOf(emaRecentHigh) + ema.length - lookback
  
  // 价格创新高但 EMA 未创新高
  return recentHighIndex > emaRecentHighIndex
}

/**
 * 检测金叉
 * @param ema5 EMA5 数组
 * @param ema20 EMA20 数组
 * @returns 金叉索引数组
 */
export function detectEmaGoldenCross(ema5: number[], ema20: number[]): number[] {
  const crosses: number[] = []
  
  for (let i = 1; i < ema5.length; i++) {
    if (ema5[i - 1] <= ema20[i - 1] && ema5[i] > ema20[i]) {
      crosses.push(i)
    }
  }
  
  return crosses
}

/**
 * 检测死叉
 * @param ema5 EMA5 数组
 * @param ema20 EMA20 数组
 * @returns 死叉索引数组
 */
export function detectEmaDeathCross(ema5: number[], ema20: number[]): number[] {
  const crosses: number[] = []
  
  for (let i = 1; i < ema5.length; i++) {
    if (ema5[i - 1] >= ema20[i - 1] && ema5[i] < ema20[i]) {
      crosses.push(i)
    }
  }
  
  return crosses
}

/**
 * 检测多头排列
 * @param ema5 EMA5 数组
 * @param ema10 EMA10 数组
 * @param ema20 EMA20 数组
 * @param ema60 EMA60 数组
 * @returns 多头排列索引数组
 */
export function detectEmaBullishAlignment(ema5: number[], ema10: number[], ema20: number[], ema60: number[]): number[] {
  const alignments: number[] = []
  
  for (let i = 0; i < ema5.length; i++) {
    if (ema5[i] > ema10[i] && ema10[i] > ema20[i] && ema20[i] > ema60[i]) {
      alignments.push(i)
    }
  }
  
  return alignments
}

/**
 * 检测空头排列
 * @param ema5 EMA5 数组
 * @param ema10 EMA10 数组
 * @param ema20 EMA20 数组
 * @param ema60 EMA60 数组
 * @returns 空头排列索引数组
 */
export function detectEmaBearishAlignment(ema5: number[], ema10: number[], ema20: number[], ema60: number[]): number[] {
  const alignments: number[] = []
  
  for (let i = 0; i < ema5.length; i++) {
    if (ema5[i] < ema10[i] && ema10[i] < ema20[i] && ema20[i] < ema60[i]) {
      alignments.push(i)
    }
  }
  
  return alignments
}

/**
 * 检测 EMA 支撑
 * @param prices 价格数组
 * @param ema EMA 数组
 * @returns 支撑点索引
 */
export function detectEmaSupport(prices: number[], ema: number[]): number {
  for (let i = 1; i < prices.length; i++) {
    // 价格回踩 EMA ± 1% 范围
    const threshold = ema[i] * 0.01
    if (Math.abs(prices[i] - ema[i]) < threshold) {
      // 随后价格上涨
      if (i + 1 < prices.length && prices[i + 1] > prices[i]) {
        return i
      }
    }
  }
  return -1
}

/**
 * 计算所有 EMA 数据
 * @param klines K 线数据
 * @param params 参数配置
 * @returns EMA 指标数据数组
 */
export function calculateEMAForKlines(klines: any[], params = DEFAULT_EMA_PARAMS): any[] {
  const closes = klines.map(k => k.close)
  
  const ema5 = calculateEMA(closes, params.ema5)
  const ema10 = calculateEMA(closes, params.ema10)
  const ema20 = calculateEMA(closes, params.ema20)
  const ema60 = calculateEMA(closes, params.ema60)
  
  return klines.map((kline, index) => ({
    time: kline.time,
    ema5: ema5[index] || 0,
    ema10: ema10[index] || 0,
    ema20: ema20[index] || 0,
    ema60: ema60[index] || 0
  }))
}
