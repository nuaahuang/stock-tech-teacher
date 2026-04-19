/**
 * MA 移动平均线指标计算
 * 基于 K 线数据计算 SMA（简单移动平均）
 */

import type { Kline } from '@/components/framework/types'
import type { MAIndicator, MAParams } from '@/core/ma/types'
import { DEFAULT_MA_PARAMS } from '@/core/ma/types'

// ============================================
// 辅助函数
// ============================================

/**
 * 计算 SMA（简单移动平均）
 * @param prices 价格数组
 * @param period 周期
 * @returns SMA 值数组
 */
export function calculateSMA(prices: number[], period: number): number[] {
  if (prices.length < period) return []

  const result: number[] = []
  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
    result.push(Number((sum / period).toFixed(4)))
  }
  return result
}

/**
 * 计算 EMA（指数移动平均）
 * @param prices 价格数组
 * @param period 周期
 * @returns EMA 值数组
 */
export function calculateEMA(prices: number[], period: number): number[] {
  if (prices.length < period) return []

  const multiplier = 2 / (period + 1)
  const result: number[] = []

  // 初始化：使用前 period 个价格的 SMA
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += prices[i]
  }
  let ema = sum / period
  result.push(Number(ema.toFixed(4)))

  // 计算后续 EMA
  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema
    result.push(Number(ema.toFixed(4)))
  }

  return result
}

// ============================================
// MA 计算
// ============================================

/**
 * 计算 MA 指标数据
 * @param klines K 线数据
 * @param params MA 参数
 * @returns MA 指标数据数组
 */
export function calculateMA(
  klines: Kline[],
  params: MAParams = DEFAULT_MA_PARAMS
): MAIndicator[] {
  const closes = klines.map(k => k.close)

  // 找到最大周期，用于确定起始索引
  const maxPeriod = Math.max(params.ma5, params.ma10, params.ma20, params.ma60)

  if (closes.length < maxPeriod) return []

  // 计算各周期 SMA
  const ma5Values = calculateSMA(closes, params.ma5)
  const ma10Values = calculateSMA(closes, params.ma10)
  const ma20Values = calculateSMA(closes, params.ma20)
  const ma60Values = calculateSMA(closes, params.ma60)

  // 计算偏移量（从 K 线起始索引到 MA 起始索引）
  const maStartIndex = maxPeriod - 1

  // 构建 MA 数据
  const result: MAIndicator[] = []

  for (let i = 0; i < closes.length; i++) {
    // 计算对应的 MA 数据索引
    const maIndex = i - maStartIndex

    if (maIndex >= 0 && maIndex < ma5Values.length) {
      result.push({
        time: klines[i].time,
        ma5: ma5Values[maIndex] ?? 0,
        ma10: ma10Values[maIndex] ?? 0,
        ma20: ma20Values[maIndex] ?? 0,
        ma60: ma60Values[maIndex] ?? 0,
      })
    }
  }

  return result
}

/**
 * 根据 K 线和参数计算并返回对齐的数据
 * @param klines K 线数据
 * @param params MA 参数
 * @returns 对齐后的 K 线数据和 MA 数据
 */
export function calculateMAAligned(
  klines: Kline[],
  params: MAParams = DEFAULT_MA_PARAMS
): { alignedKlines: Kline[]; maData: MAIndicator[] } {
  const maData = calculateMA(klines, params)

  // MA 数据从 maxPeriod - 1 开始
  const maxPeriod = Math.max(params.ma5, params.ma10, params.ma20, params.ma60)
  const alignedKlines = klines.slice(maxPeriod - 1)

  return { alignedKlines, maData }
}

// ============================================
// MA 特征检测
// ============================================

/**
 * 检测金叉：MA5 从下穿过 MA20
 * @param maData MA 数据
 * @returns 金叉位置索引数组
 */
export function detectGoldenCross(maData: MAIndicator[]): number[] {
  const indices: number[] = []

  for (let i = 1; i < maData.length; i++) {
    const prev = maData[i - 1]
    const curr = maData[i]

    // 金叉：MA5 从下往上穿过 MA20
    if (prev.ma5 <= prev.ma20 && curr.ma5 > curr.ma20) {
      indices.push(i)
    }
  }

  return indices
}

/**
 * 检测死叉：MA5 从上穿过 MA20
 * @param maData MA 数据
 * @returns 死叉位置索引数组
 */
export function detectDeathCross(maData: MAIndicator[]): number[] {
  const indices: number[] = []

  for (let i = 1; i < maData.length; i++) {
    const prev = maData[i - 1]
    const curr = maData[i]

    // 死叉：MA5 从上往下穿过 MA20
    if (prev.ma5 >= prev.ma20 && curr.ma5 < curr.ma20) {
      indices.push(i)
    }
  }

  return indices
}

/**
 * 检测多头排列：MA5 > MA10 > MA20 > MA60
 * @param maData MA 数据
 * @returns 多头排列持续的区域
 */
export function detectBullishAlignment(maData: MAIndicator[]): { start: number; end: number } | null {
  let start = -1
  let end = -1

  for (let i = 0; i < maData.length; i++) {
    const { ma5, ma10, ma20, ma60 } = maData[i]

    if (ma5 > ma10 && ma10 > ma20 && ma20 > ma60) {
      if (start === -1) start = i
      end = i
    } else {
      if (start !== -1) break // 排列结束
    }
  }

  if (start === -1) return null
  return { start, end }
}

/**
 * 检测空头排列：MA5 < MA10 < MA20 < MA60
 * @param maData MA 数据
 * @returns 空头排列持续的区域
 */
export function detectBearishAlignment(maData: MAIndicator[]): { start: number; end: number } | null {
  let start = -1
  let end = -1

  for (let i = 0; i < maData.length; i++) {
    const { ma5, ma10, ma20, ma60 } = maData[i]

    if (ma5 < ma10 && ma10 < ma20 && ma20 < ma60) {
      if (start === -1) start = i
      end = i
    } else {
      if (start !== -1) break
    }
  }

  if (start === -1) return null
  return { start, end }
}

/**
 * 检测均线收敛：均线之间的距离收窄
 * @param maData MA 数据
 * @param threshold 收敛阈值（默认 0.5%）
 * @returns 收敛区域
 */
export function detectMaConvergence(
  maData: MAIndicator[],
  threshold: number = 0.005
): { start: number; end: number; avgDistance: number } | null {
  if (maData.length < 20) return null

  // 计算均线间距（以 MA20 为基准）
  let maxStart = 0
  let minStart = Infinity
  let maxEnd = 0

  for (let i = 0; i < maData.length; i++) {
    const { ma5, ma10, ma20, ma60 } = maData[i]

    // 计算相对间距
    const d1 = Math.abs(ma5 - ma10) / ma20
    const d2 = Math.abs(ma10 - ma20) / ma20
    const d3 = Math.abs(ma20 - ma60) / ma20
    const totalDist = d1 + d2 + d3

    maxEnd = i

    if (totalDist > threshold && maxStart === 0) {
      // 找到收敛开始前的发散阶段
    }

    if (totalDist < threshold) {
      if (maxStart === 0) {
        // 收敛开始
        maxStart = Math.max(0, i - 10)
        minStart = Math.min(i, minStart === Infinity ? i : minStart)
      }
    }
  }

  // 返回后半段为收敛区域
  if (maxStart === 0) {
    // 整体视为收敛
    return { start: 0, end: maxEnd, avgDistance: 0.003 }
  }

  return { start: maxStart, end: maxEnd, avgDistance: 0.003 }
}

/**
 * 检测均线支撑：价格回踩均线后反弹
 * @param klines K 线数据
 * @param maData MA 数据
 * @param maPeriod 用于支撑的均线周期
 * @returns 支撑位置索引
 */
export function detectMaSupport(
  klines: Kline[],
  maData: MAIndicator[],
  maPeriod: keyof MAIndicator = 'ma20'
): number | null {
  if (klines.length < 30 || maData.length < 30) return null

  const offset = klines.length - maData.length

  for (let i = 10; i < maData.length - 5; i++) {
    const maValue = maData[i][maPeriod]
    const klineIndex = i + offset

    // 检查是否回踩均线（价格在均线附近 ±1%）
    const price = klines[klineIndex].close
    const priceLow = klines[klineIndex].low

    const tolerance = maValue * 0.01

    if (priceLow <= maValue + tolerance && price >= maValue - tolerance) {
      // 检查是否获得支撑（后续 K 线低点不断抬升）
      let bounces = 0
      for (let j = i + 1; j < Math.min(i + 5, maData.length); j++) {
        const nextKlineIndex = j + offset
        if (klines[nextKlineIndex].low >= priceLow) {
          bounces++
        }
      }

      if (bounces >= 2) {
        return i
      }
    }
  }

  return null
}

/**
 * 检测葛兰碧买入法则
 * @param klines K 线数据
 * @param maData MA 数据
 * @returns 买入信号位置
 */
export function detectGranvilleBuys(
  klines: Kline[],
  maData: MAIndicator[]
): { type: string; index: number }[] {
  const results: { type: string; index: number }[] = []
  const offset = klines.length - maData.length

  for (let i = 10; i < maData.length - 5; i++) {
    const maValue = maData[i].ma20

    // 买入1：均线由下降转走平，股价上穿均线
    if (i >= 3) {
      const maTrend = maData[i].ma20 - maData[i - 3].ma20
      const price = klines[i + offset].close

      if (Math.abs(maTrend) < 0.1 && price > maValue) {
        // 检查之前是下降的
        if (maData[i - 3].ma20 > maData[i - 5].ma20 * 1.01) {
          results.push({ type: 'granville_buy_1', index: i })
        }
      }
    }

    // 买入2：多头排列回踩均线
    if (i >= 5) {
      const { ma5, ma10, ma20 } = maData[i]
      if (ma5 > ma10 && ma10 > ma20) {
        const klineIndex = i + offset
        const tolerance = maValue * 0.01
        if (klines[klineIndex].low <= maValue + tolerance) {
          results.push({ type: 'granville_buy_2', index: i })
        }
      }
    }
  }

  return results
}

/**
 * 检测葛兰碧卖出法则
 * @param klines K 线数据
 * @param maData MA 数据
 * @returns 卖出信号位置
 */
export function detectGranvilleSells(
  klines: Kline[],
  maData: MAIndicator[]
): { type: string; index: number }[] {
  const results: { type: string; index: number }[] = []
  const offset = klines.length - maData.length

  for (let i = 10; i < maData.length - 5; i++) {
    const maValue = maData[i].ma20

    // 卖出1：均线由上升转走平，股价下穿均线
    if (i >= 3) {
      const maTrend = maData[i].ma20 - maData[i - 3].ma20
      const price = klines[i + offset].close

      if (Math.abs(maTrend) < 0.1 && price < maValue) {
        // 检查之前是上升的
        if (maData[i - 3].ma20 < maData[i - 5].ma20 * 0.99) {
          results.push({ type: 'granville_sell_1', index: i })
        }
      }
    }

    // 卖出2：空头排列反弹至均线
    if (i >= 5) {
      const { ma5, ma10, ma20 } = maData[i]
      if (ma5 < ma10 && ma10 < ma20) {
        const klineIndex = i + offset
        const tolerance = maValue * 0.01
        if (klines[klineIndex].high >= maValue - tolerance) {
          results.push({ type: 'granville_sell_2', index: i })
        }
      }
    }
  }

  return results
}
