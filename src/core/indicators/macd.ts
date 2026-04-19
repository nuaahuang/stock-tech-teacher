/**
 * MACD 指标计算器
 * 严格遵循 MACD 公式，支持教学案例生成
 * 遵循宪法 v1.0：无未来函数，仅使用历史数据
 */

import type { CandlestickData, LineData, HistogramData } from '../charts/types'
import type { Kline, MACDIndicator, MACDParams, Feature } from './types'
import { FeatureType, FeaturePriority, DEFAULT_MACD_PARAMS } from './types'

export interface MACDResult {
  macd: LineData[]
  signal: LineData[]
  histogram: HistogramData[]
}

/**
 * 计算 EMA（指数移动平均线）
 * @param prices 价格数组
 * @param period 周期
 * @returns EMA 值数组
 */
export function calculateEMAByPrice(prices: number[], period: number): number[] {
  if (prices.length < period) return []

  const multiplier = 2 / (period + 1)
  const result: number[] = []

  // 使用 SMA 作为 EMA 的初始值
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

/**
 * 计算 MACD 指标
 * @param data K线数据
 * @param params MACD 参数
 * @returns MACD 计算结果
 */
export function calculateMACD(
  data: CandlestickData[],
  params: MACDParams = DEFAULT_MACD_PARAMS
): MACDResult {
  const { fastPeriod, slowPeriod, signalPeriod } = params

  if (data.length < slowPeriod) {
    return { macd: [], signal: [], histogram: [] }
  }

  performance.mark('macd-calculation-start')

  const closePrices = data.map(d => d.close)

  // 计算快速和慢速 EMA
  const fastEMA = calculateEMAByPrice(closePrices, fastPeriod)
  const slowEMA = calculateEMAByPrice(closePrices, slowPeriod)

  // 计算 DIF 线（快线 = 快速EMA - 慢速EMA）
  const offset = slowPeriod - fastPeriod
  const difValues: number[] = []
  for (let i = 0; i < slowEMA.length; i++) {
    difValues.push(fastEMA[i + offset] - slowEMA[i])
  }

  // 计算 DEA 线（信号线 = DIF 的 EMA）
  const signalLine = calculateEMAByPrice(difValues, signalPeriod)

  // 计算 MACD 柱状图（DIF - DEA）
  const signalOffset = signalPeriod - 1
  const histogram: HistogramData[] = []
  const macdResult: LineData[] = []
  const signalResult: LineData[] = []

  for (let i = 0; i < signalLine.length; i++) {
    const macdIndex = i + signalOffset
    const baseIndex = macdIndex + slowPeriod - 1

    if (baseIndex >= data.length) break

    const macdTime = data[baseIndex].time
    const difValue = difValues[macdIndex]
    const signalValue = signalLine[i]

    macdResult.push({
      time: macdTime,
      value: Number(difValue.toFixed(4)),
    })

    signalResult.push({
      time: macdTime,
      value: Number(signalValue.toFixed(4)),
    })

    histogram.push({
      time: macdTime,
      value: Number((difValue - signalValue).toFixed(4)),
      color: difValue >= signalValue ? '#26a69a' : '#ef5350',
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

/**
 * 将 MACDResult 转换为 MACDIndicator 数组（用于教学）
 */
export function toMACDIndicator(
  data: CandlestickData[],
  macdResult: MACDResult,
  params: MACDParams = DEFAULT_MACD_PARAMS
): MACDIndicator[] {
  const { slowPeriod } = params
  const signalOffset = params.signalPeriod - 1

  return macdResult.macd.map((macdPoint, index) => {
    const signalPoint = macdResult.signal[index]
    const histogramPoint = macdResult.histogram[index]

    return {
      time: macdPoint.time,
      dif: macdPoint.value,
      dea: signalPoint.value,
      macd: histogramPoint.value,
    }
  })
}

/**
 * 检测 MACD 特征点
 * @param klines K线数据
 * @param macdData MACD 指标数据
 * @returns 特征点数组
 */
export function detectFeatures(
  klines: CandlestickData[],
  macdData: MACDIndicator[]
): Feature[] {
  const features: Feature[] = []

  // 需要至少 2 个 MACD 数据点才能检测交叉
  if (macdData.length < 2) return features

  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]

    // 检测金叉：DIF 从负转正或从下往上穿过 DEA
    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      features.push(createFeature(
        'golden-cross',
        i,
        klines[i]?.time || curr.time,
        FeatureType.GoldenCross,
        FeaturePriority.High,
        '金叉形成',
        {
          phenomenon: `DIF线在${i}处从下方上穿DEA线，形成金叉信号`,
          reason: '快速EMA与慢速EMA的差值由负转正，表明短期市场动量转强',
          tradingSignificance: '金叉是买入信号之一，但需结合市场环境和其它指标综合判断',
          注意事项: '金叉位置越低可靠性越高，零轴以下的金叉信号较弱',
        }
      ))
    }

    // 检测死叉：DIF 从正转负或从上往下穿过 DEA
    if (prev.dif >= prev.dea && curr.dif < curr.dea) {
      features.push(createFeature(
        'death-cross',
        i,
        klines[i]?.time || curr.time,
        FeatureType.DeathCross,
        FeaturePriority.High,
        '死叉形成',
        {
          phenomenon: `DIF线在${i}处从上方下穿DEA线，形成死叉信号`,
          reason: '快速EMA与慢速EMA的差值由正转负，表明短期市场动量转弱',
          tradingSignificance: '死叉是卖出信号之一，但需结合市场环境和其它指标综合判断',
          注意事项: '死叉位置越高可靠性越高，零轴以上的死叉信号较弱',
        }
      ))
    }

    // 检测零轴附近的金叉（更有力的信号）
    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      if (Math.abs(curr.dif) < 0.05) {
        features.push(createFeature(
          'zero-golden-cross',
          i,
          klines[i]?.time || curr.time,
          FeatureType.GoldenCross,
          FeaturePriority.Medium,
          '零轴金叉',
          {
            phenomenon: `DIF线在零轴附近形成金叉`,
            reason: '零轴是多空分界线，在零轴附近形成的金叉表明市场可能由弱转强',
            tradingSignificance: '零轴金叉是较强的买入信号，可考虑适度建仓',
            注意事项: '需等待确认，关注后续是否能站稳零轴',
          }
        ))
      }
    }
  }

  return features
}

/**
 * 创建特征点对象
 */
function createFeature(
  id: string,
  index: number,
  time: string,
  type: FeatureType,
  priority: FeaturePriority,
  description: string,
  explanation: Feature['explanation']
): Feature {
  return {
    id: `${type}-${index}-${Date.now()}`,
    type,
    index,
    time,
    priority,
    description,
    explanation,
    autoPause: priority === FeaturePriority.High,
    pauseDuration: priority === FeaturePriority.High ? 500 : 0,
  }
}

/**
 * 验证 MACD 计算结果的正确性
 */
export function validateMACDResult(
  data: CandlestickData[],
  macdResult: MACDResult
): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  // 验证数据长度
  if (macdResult.macd.length !== macdResult.signal.length) {
    errors.push('MACD线和信号线长度不一致')
  }

  if (macdResult.macd.length !== macdResult.histogram.length) {
    errors.push('MACD线和柱状图长度不一致')
  }

  // 验证柱状图计算
  for (let i = 0; i < macdResult.histogram.length; i++) {
    const expectedHistogram = macdResult.macd[i].value - macdResult.signal[i].value
    const actualHistogram = macdResult.histogram[i].value

    if (Math.abs(expectedHistogram - actualHistogram) > 0.0001) {
      errors.push(`柱状图计算错误 at index ${i}`)
      break
    }
  }

  // 验证时间序列一致性
  for (let i = 1; i < macdResult.macd.length; i++) {
    if (macdResult.macd[i].time !== macdResult.histogram[i].time) {
      errors.push('MACD线和柱状图时间戳不一致')
      break
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
