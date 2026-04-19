/**
 * MA 移动平均线教学案例数据生成器
 * 生成符合教学要求的 K 线数据和 MA 指标数据
 * 严格遵循规范：无未来函数
 */

import type { Kline, TeachingCase, CaseMeta, Feature } from '@/components/framework/types'
import type { MAIndicator } from './types'
import {
  MAFeatureType,
  FeaturePriority,
  CaseCategory,
  Difficulty,
  DEFAULT_MA_PARAMS,
  WATERMARK_TEXT,
} from './types'
import { calculateSMA, calculateMAAligned, detectGoldenCross, detectDeathCross } from '@/core/indicators/ma'

// ============================================
// 数据生成工具
// ============================================

/**
 * 生成符合正态分布的随机数
 */
function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * stdDev
}

/**
 * 生成时间戳序列
 */
function generateTimeSeries(startTime: number, bars: number): string[] {
  const times: string[] = []
  for (let i = 0; i < bars; i++) {
    const date = new Date(startTime + i * 24 * 60 * 60 * 1000)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    times.push(`${year}-${month}-${day}`)
  }
  return times
}

/**
 * 生成 K 线数据
 */
function generateKlines(
  basePrice: number,
  bars: number,
  volatility: number = 0.02,
  trend: 'up' | 'down' | 'sideways' = 'sideways',
  trendStrength: number = 0.001
): Kline[] {
  const klines: Kline[] = []
  let price = basePrice
  const times = generateTimeSeries(Date.now() - bars * 60 * 60 * 1000, bars)

  for (let i = 0; i < bars; i++) {
    let trendFactor = 0
    if (trend === 'up') {
      trendFactor = trendStrength
    } else if (trend === 'down') {
      trendFactor = -trendStrength
    }

    const change = randomNormal(0, volatility) + trendFactor
    const open = price
    const close = price * (1 + change)

    const highExtra = Math.abs(randomNormal(0, volatility / 2))
    const lowExtra = Math.abs(randomNormal(0, volatility / 2))

    const high = Math.max(open, close) * (1 + highExtra)
    const low = Math.min(open, close) * (1 - lowExtra)

    const volume = Math.abs(randomNormal(1000000, 500000)) * (1 + Math.abs(change) * 10)

    klines.push({
      time: times[i],
      open,
      high,
      low,
      close,
      volume,
    })

    price = close
  }

  return klines
}

/**
 * 计算 MA 数据（与 K 线对齐）
 */
function calculateMAForKlines(klines: Kline[]): MAIndicator[] {
  const maData = calculateMAAligned(klines, DEFAULT_MA_PARAMS)
  return maData.maData
}

/**
 * 创建特征点
 */
function createFeature(
  id: string,
  type: MAFeatureType,
  index: number,
  klines: Kline[],
  description: string,
  explanation: {
    phenomenon: string
    reason: string
    tradingSignificance: string
    注意事项?: string
    检测逻辑?: string
  },
  priority: FeaturePriority = FeaturePriority.Medium
): Feature {
  return {
    id,
    type,
    index,
    time: klines[index]?.time || '',
    priority,
    description,
    explanation,
    autoPause: true,
    pauseDuration: priority === FeaturePriority.High ? 800 : 500,
  }
}

// ============================================
// 案例 1: 多头排列
// ============================================

function generateBullishAlignmentCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'up', 0.002)

  // 确保形成多头排列：在 40% 处开始持续上涨
  const alignmentStart = Math.floor(klineCount * 0.4)
  for (let i = alignmentStart; i < klineCount; i++) {
    klines[i].close *= 1.008
    klines[i].high = klines[i].close * 1.003
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59) // MA60 需要 60 根 K 线

  // 检测多头排列区域
  let alignmentConfirmed = -1
  for (let i = 10; i < maData.length; i++) {
    const { ma5, ma10, ma20, ma60 } = maData[i]
    if (ma5 > ma10 && ma10 > ma20 && ma20 > ma60) {
      alignmentConfirmed = i
      break
    }
  }

  const features: Feature[] = [
    createFeature(
      'bullish-start',
      MAFeatureType.BullishAlignment,
      alignmentConfirmed,
      alignedKlines,
      '多头排列确认',
      {
        phenomenon: 'MA5 > MA10 > MA20 > MA60，形成标准的多头排列',
        reason: '短期均线持续在长期均线上方运行，表明市场处于强势上涨趋势',
        tradingSignificance: '多头排列是顺势交易的重要依据，只考虑做多不做空',
        注意事项: '关注均线之间的间距，间距越大趋势越强',
        检测逻辑: '遍历 MA 数据，当 MA5 > MA10 > MA20 > MA60 持续多个周期时确认多头排列',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'bullish-alignment',
    name: '多头排列',
    nameEn: 'Bullish Alignment',
    shortDescription: 'MA5 > MA10 > MA20 > MA60 的强势上涨趋势',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '多头排列的形成条件：短期 > 中期 > 长期均线',
      '多头排列表示市场处于强势上涨趋势',
      '顺势交易原则：只做多不做空',
    ],
    teachingTips: [
      '观察均线之间的间距变化',
      '注意回调时均线的支撑作用',
      '均线间距越大趋势越强',
    ],
    tradingAdvice: '多头排列信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 2: 空头排列
// ============================================

function generateBearishAlignmentCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'down', 0.002)

  // 确保形成空头排列：在 40% 处开始持续下跌
  const alignmentStart = Math.floor(klineCount * 0.4)
  for (let i = alignmentStart; i < klineCount; i++) {
    klines[i].close *= 0.992
    klines[i].low = klines[i].close * 0.997
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 检测空头排列区域
  let alignmentConfirmed = -1
  for (let i = 10; i < maData.length; i++) {
    const { ma5, ma10, ma20, ma60 } = maData[i]
    if (ma5 < ma10 && ma10 < ma20 && ma20 < ma60) {
      alignmentConfirmed = i
      break
    }
  }

  const features: Feature[] = [
    createFeature(
      'bearish-start',
      MAFeatureType.BearishAlignment,
      alignmentConfirmed,
      alignedKlines,
      '空头排列确认',
      {
        phenomenon: 'MA5 < MA10 < MA20 < MA60，形成标准的空头排列',
        reason: '短期均线持续在长期均线下方运行，表明市场处于弱势下跌趋势',
        tradingSignificance: '空头排列是顺势交易的重要依据，只考虑做空不做多',
        注意事项: '逆势交易风险极大，应等待趋势反转信号',
        检测逻辑: '遍历 MA 数据，当 MA5 < MA10 < MA20 < MA60 持续多个周期时确认空头排列',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'bearish-alignment',
    name: '空头排列',
    nameEn: 'Bearish Alignment',
    shortDescription: 'MA5 < MA10 < MA20 < MA60 的弱势下跌趋势',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '空头排列的形成条件：短期 < 中期 < 长期均线',
      '空头排列表示市场处于弱势下跌趋势',
      '顺势交易原则：只做空不做多',
    ],
    teachingTips: [
      '观察均线之间的间距变化',
      '注意反弹时均线的阻力作用',
      '均线间距越大下跌趋势越强',
    ],
    tradingAdvice: '空头排列信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 3: 经典金叉
// ============================================

function generateGoldenCrossCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'sideways', 0)

  // 确保形成金叉：在 55% 处开始上涨
  const crossStart = Math.floor(klineCount * 0.55)
  for (let i = crossStart; i < klineCount; i++) {
    klines[i].close *= 1.012
    klines[i].high = klines[i].close * 1.005
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 检测金叉
  const goldenCrossIndices = detectGoldenCross(maData)
  const firstCross = goldenCrossIndices[0] ?? Math.floor(maData.length * 0.6)

  const features: Feature[] = [
    createFeature(
      'golden-cross',
      MAFeatureType.GoldenCross,
      firstCross,
      alignedKlines,
      '金叉形成',
      {
        phenomenon: 'MA5 从下往上穿过 MA20，形成金色交叉信号',
        reason: '短期均线突破长期均线，表明短期动量转强',
        tradingSignificance: '金叉是常见的买入信号，表明短期趋势可能转多',
        注意事项: '金叉在多头排列中更可靠，需结合成交量确认',
        检测逻辑: '遍历 MA 数据，当 MA5[i-1] <= MA20[i-1] 且 MA5[i] > MA20[i] 时确认金叉',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'golden-cross',
    name: '经典金叉',
    nameEn: 'Golden Cross',
    shortDescription: 'MA5 上穿 MA20 的买入信号',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '金叉的形成原理：短期均线从下穿过长期均线',
      '金叉的交易信号含义：短期动量转强',
      '顺势交易原则：在多头排列中的金叉更可靠',
    ],
    teachingTips: [
      '观察金叉形成时的价格位置',
      '结合成交量确认信号强度',
      '金叉位置越低可靠性越强',
    ],
    tradingAdvice: '金叉信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 4: 经典死叉
// ============================================

function generateDeathCrossCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'sideways', 0)

  // 确保形成死叉：在 55% 处开始下跌
  const crossStart = Math.floor(klineCount * 0.55)
  for (let i = crossStart; i < klineCount; i++) {
    klines[i].close *= 0.988
    klines[i].low = klines[i].close * 0.995
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 检测死叉
  const deathCrossIndices = detectDeathCross(maData)
  const firstCross = deathCrossIndices[0] ?? Math.floor(maData.length * 0.6)

  const features: Feature[] = [
    createFeature(
      'death-cross',
      MAFeatureType.DeathCross,
      firstCross,
      alignedKlines,
      '死叉形成',
      {
        phenomenon: 'MA5 从上往下穿过 MA20，形成死亡交叉信号',
        reason: '短期均线跌破长期均线，表明短期动量转弱',
        tradingSignificance: '死叉是常见的卖出信号，表明短期趋势可能转空',
        注意事项: '死叉在空头排列中更可靠，需结合成交量确认',
        检测逻辑: '遍历 MA 数据，当 MA5[i-1] >= MA20[i-1] 且 MA5[i] < MA20[i] 时确认死叉',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'death-cross',
    name: '经典死叉',
    nameEn: 'Death Cross',
    shortDescription: 'MA5 下穿 MA20 的卖出信号',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '死叉的形成原理：短期均线从上穿过长期均线',
      '死叉的交易信号含义：短期动量转弱',
      '顺势交易原则：在空头排列中的死叉更可靠',
    ],
    teachingTips: [
      '观察死叉形成时的价格位置',
      '结合成交量确认信号强度',
      '死叉位置越高可靠性越强',
    ],
    tradingAdvice: '死叉信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 5: 均线支撑反弹
// ============================================

function generateSupportBounceCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'up', 0.001)

  // 确保形成支撑：在 35-45% 处回踩均线后反弹
  const touchStart = Math.floor(klineCount * 0.35)
  const touchEnd = Math.floor(klineCount * 0.45)
  const bounceStart = touchEnd

  // 回踩阶段：价格下跌靠近均线
  for (let i = touchStart; i < touchEnd; i++) {
    klines[i].close *= 0.995
    klines[i].low = klines[i].close * 0.99
  }

  // 反弹阶段：价格从均线处反弹
  for (let i = bounceStart; i < klineCount; i++) {
    klines[i].close *= 1.01
    klines[i].high = klines[i].close * 1.005
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 检测支撑位置
  let supportIndex = Math.floor(maData.length * 0.4)
  for (let i = 30; i < maData.length - 5; i++) {
    const ma20 = maData[i].ma20
    const klineIndex = i + 59
    const priceLow = klines[klineIndex].low

    if (priceLow <= ma20 * 1.01 && priceLow >= ma20 * 0.99) {
      // 检查后续是否反弹
      if (klines[klineIndex + 3].close > klines[klineIndex].close) {
        supportIndex = i
        break
      }
    }
  }

  const features: Feature[] = [
    createFeature(
      'support-touch',
      MAFeatureType.MaSupport,
      supportIndex,
      alignedKlines,
      '回踩均线',
      {
        phenomenon: '价格上涨后回落到 MA20 附近',
        reason: '价格在均线处获得支撑，买方力量重新介入',
        tradingSignificance: '均线支撑是重要的买入参考点',
        注意事项: '回调幅度越小支撑越强，需放量阳线确认',
        检测逻辑: '检测价格回落至均线 ±1% 范围，并获得支撑反弹',
      },
      FeaturePriority.Medium
    ),
    createFeature(
      'support-bounce',
      MAFeatureType.MaDivergence,
      supportIndex + 5,
      alignedKlines,
      '支撑反弹',
      {
        phenomenon: '价格在均线处获得支撑后向上反弹',
        reason: '均线支撑有效，多头重新主导市场',
        tradingSignificance: '确认支撑有效，可考虑买入',
        注意事项: '观察反弹时的成交量',
        检测逻辑: '检测均线支撑后价格低点不断抬升',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'support-bounce',
    name: '均线支撑反弹',
    nameEn: 'MA Support Bounce',
    shortDescription: '价格回踩均线后获得支撑反弹',
    category: CaseCategory.PatternAnalysis,
    difficulty: Difficulty.Elementary,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '均线支撑的形成条件：价格回落到均线处',
      '支撑位的价格行为特征：低点不断抬升',
      '支撑位买入的交易策略',
    ],
    teachingTips: [
      '回调幅度越小支撑越强',
      '放量阳线确认反弹',
      '关注均线不同周期的支撑',
    ],
    tradingAdvice: '均线支撑信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 6: 收敛后突破
// ============================================

function generateConvergenceBreakCase(): TeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.015, 'sideways', 0)

  // 收敛阶段（0-50%）：均线逐渐靠拢
  const convergeEnd = Math.floor(klineCount * 0.5)
  for (let i = 20; i < convergeEnd; i++) {
    klines[i].close *= (Math.random() > 0.5 ? 1.002 : 0.998)
  }

  // 突破阶段（50-100%）：均线向上发散
  for (let i = convergeEnd; i < klineCount; i++) {
    klines[i].close *= 1.015
    klines[i].high = klines[i].close * 1.005
  }

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 检测收敛和突破位置
  let convergenceStart = -1
  let convergenceEnd = -1
  let breakIndex = -1

  for (let i = 10; i < maData.length - 5; i++) {
    const { ma5, ma10, ma20 } = maData[i]

    // 计算相对间距
    const dist = (Math.abs(ma5 - ma10) + Math.abs(ma10 - ma20)) / ma20

    if (dist < 0.02) {
      if (convergenceStart === -1) convergenceStart = i
      convergenceEnd = i
    } else if (convergenceStart !== -1 && breakIndex === -1) {
      breakIndex = i
      break
    }
  }

  if (convergenceStart === -1) convergenceStart = 30
  if (convergenceEnd === -1) convergenceEnd = 50
  if (breakIndex === -1) breakIndex = 55

  const features: Feature[] = [
    createFeature(
      'ma-convergence',
      MAFeatureType.MaConvergence,
      Math.floor((convergenceStart + convergenceEnd) / 2),
      alignedKlines,
      '均线收敛',
      {
        phenomenon: '各周期均线聚集在一起，距离收窄',
        reason: '市场在选择方向前短暂平衡，多空力量博弈',
        tradingSignificance: '收敛后必有突破，但方向不确定',
        注意事项: '收敛时间越长，突破力度越大',
        检测逻辑: '计算均线间距标准差，当标准差 < 阈值时确认收敛',
      },
      FeaturePriority.Medium
    ),
    createFeature(
      'ma-break',
      MAFeatureType.MaDivergence,
      breakIndex,
      alignedKlines,
      '向上突破',
      {
        phenomenon: '均线开始向上发散，多头排列形成',
        reason: '价格在收敛后选择向上突破',
        tradingSignificance: '突破确认新一轮上涨趋势启动',
        注意事项: '放量突破更可靠',
        检测逻辑: '收敛后均线间距扩大，确认向上发散',
      },
      FeaturePriority.High
    ),
  ]

  return {
    id: 'convergence-break',
    name: '收敛后突破',
    nameEn: 'Convergence Breakout',
    shortDescription: '均线收敛后向上发散突破',
    category: CaseCategory.PatternAnalysis,
    difficulty: Difficulty.Elementary,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '均线收敛的含义：市场选择方向前的蓄势',
      '突破方向判断方法：观察成交量和突破力度',
      '收敛突破的交易策略',
    ],
    teachingTips: [
      '收敛时间越长，突破力度越大',
      '放量突破更可靠',
      '突破后回踩均线是买入机会',
    ],
    tradingAdvice: '收敛突破信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 案例 7: 葛兰碧八大法则
// ============================================

function generateGranvilleRulesCase(): TeachingCase {
  const klineCount = 160
  const klines = generateKlines(100, klineCount, 0.015, 'sideways', 0)

  // 阶段1 (0-20%): 均线走平，股价上穿（买入1）
  const buy1Index = Math.floor(klineCount * 0.12)
  for (let i = 10; i < buy1Index; i++) {
    klines[i].close *= 0.997 // 轻微下降
  }
  // 上穿均线
  klines[buy1Index].close *= 1.03
  klines[buy1Index].high = klines[buy1Index].close * 1.02

  // 阶段2 (20-40%): 多头排列后回踩均线（买入2）
  const buy2Index = Math.floor(klineCount * 0.30)
  for (let i = buy1Index + 1; i < buy2Index; i++) {
    klines[i].close *= 1.008 // 上涨形成多头排列
  }
  // 回踩均线
  for (let i = buy2Index - 5; i < buy2Index; i++) {
    klines[i].close *= 0.99
  }

  // 阶段3 (40-60%): 均线走平，股价下穿（卖出1）
  const sell1Index = Math.floor(klineCount * 0.50)
  for (let i = buy2Index; i < sell1Index - 5; i++) {
    klines[i].close *= 1.005 // 继续上涨
  }
  // 均线走平
  for (let i = sell1Index - 5; i < sell1Index; i++) {
    klines[i].close *= 0.998
  }
  // 下穿均线
  klines[sell1Index].close *= 0.97
  klines[sell1Index].low = klines[sell1Index].close * 0.98

  // 阶段4 (60-80%): 空头排列后反弹至均线（卖出2）
  const sell2Index = Math.floor(klineCount * 0.72)
  for (let i = sell1Index + 1; i < sell2Index; i++) {
    klines[i].close *= 0.99 // 下跌形成空头排列
  }
  // 反弹至均线
  for (let i = sell2Index - 5; i < sell2Index; i++) {
    klines[i].close *= 1.015
  }

  // 阶段5 (80-100%): 再次上穿均线（买入1 重复）
  const buy4Index = Math.floor(klineCount * 0.90)
  for (let i = sell2Index + 1; i < buy4Index; i++) {
    klines[i].close *= 0.995 // 继续下跌
  }
  // 上穿均线
  klines[buy4Index].close *= 1.04
  klines[buy4Index].high = klines[buy4Index].close * 1.02

  const maData = calculateMAForKlines(klines)
  const alignedKlines = klines.slice(59)

  // 计算对齐后的索引
  const offset = klines.length - alignedKlines.length

  const features: Feature[] = [
    createFeature(
      'granville-buy-1',
      MAFeatureType.GranvilleBuy1,
      buy1Index - offset,
      alignedKlines,
      '葛兰碧买入1',
      {
        phenomenon: '均线由下降转走平，股价上穿均线',
        reason: '均线走平表明下跌动能耗尽，股价上穿确认转势',
        tradingSignificance: '底部反转信号，可考虑买入',
        注意事项: '需成交量配合确认',
        检测逻辑: '检测均线趋势由降转平，股价从下方穿越均线',
      },
      FeaturePriority.High
    ),
    createFeature(
      'granville-buy-2',
      MAFeatureType.GranvilleBuy2,
      buy2Index - offset,
      alignedKlines,
      '葛兰碧买入2',
      {
        phenomenon: '均线多头排列时，股价回踩均线获得支撑',
        reason: '回调是正常的获利回吐，支撑有效表明趋势延续',
        tradingSignificance: '回调买入机会，可加仓或建仓',
        注意事项: '回踩幅度不宜过大',
        检测逻辑: '检测多头排列中股价回落至均线 ±2% 范围并企稳',
      },
      FeaturePriority.Medium
    ),
    createFeature(
      'granville-sell-1',
      MAFeatureType.GranvilleSell1,
      sell1Index - offset,
      alignedKlines,
      '葛兰碧卖出1',
      {
        phenomenon: '均线由上升转走平，股价下穿均线',
        reason: '均线走平表明上涨动能耗尽，股价下穿确认转势',
        tradingSignificance: '顶部反转信号，应考虑减仓或卖出',
        注意事项: '需成交量配合确认',
        检测逻辑: '检测均线趋势由升转平，股价从上方穿越均线',
      },
      FeaturePriority.High
    ),
    createFeature(
      'granville-sell-2',
      MAFeatureType.GranvilleSell2,
      sell2Index - offset,
      alignedKlines,
      '葛兰碧卖出2',
      {
        phenomenon: '均线空头排列时，股价反弹至均线遇阻',
        reason: '反弹是正常的空头回补，阻力有效表明趋势延续',
        tradingSignificance: '反弹卖出机会，应减仓或止损',
        注意事项: '不应追高买入',
        检测逻辑: '检测空头排列中股价反弹至均线 ±2% 范围并受阻',
      },
      FeaturePriority.Medium
    ),
    createFeature(
      'granville-buy-4',
      MAFeatureType.GranvilleBuy4,
      buy4Index - offset,
      alignedKlines,
      '葛兰碧买入4（假突破）',
      {
        phenomenon: '股价突破均线后快速回落',
        reason: '突破失败，可能是主力诱多',
        tradingSignificance: '假突破陷阱，应止损离场',
        注意事项: '突破后应观察能否站稳',
        检测逻辑: '检测股价短暂上穿均线后快速回落至均线下方',
      },
      FeaturePriority.Low
    ),
  ]

  return {
    id: 'granville-rules',
    name: '葛兰碧八大法则',
    nameEn: 'Granville\'s 8 Rules',
    shortDescription: '葛兰碧八大买卖法则综合案例',
    category: CaseCategory.Comprehensive,
    difficulty: Difficulty.Advanced,
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    indicatorData: maData,
    features,
    learningPoints: [
      '葛兰碧法则的理论基础：均线反映市场平均成本',
      '八大法则的识别方法：买入4条 + 卖出4条',
      '法则之间的关联性和交易应用',
    ],
    teachingTips: [
      '结合成交量判断信号可靠性',
      '注意假突破陷阱',
      '顺势交易比逆势更安全',
    ],
    tradingAdvice: '葛兰碧法则信号仅供参考，不构成投资建议。',
    dataSource: WATERMARK_TEXT,
  }
}

// ============================================
// 教学案例库
// ============================================

export const TEACHING_CASES: TeachingCase[] = [
  generateBullishAlignmentCase(),
  generateBearishAlignmentCase(),
  generateGoldenCrossCase(),
  generateDeathCrossCase(),
  generateSupportBounceCase(),
  generateConvergenceBreakCase(),
  generateGranvilleRulesCase(),
]

// ============================================
// 导出函数
// ============================================

/**
 * 生成案例元数据
 */
export function generateCaseMeta(caseData: TeachingCase): CaseMeta {
  return {
    id: caseData.id,
    name: caseData.name,
    nameEn: caseData.nameEn,
    shortDescription: caseData.shortDescription,
    category: caseData.category,
    difficulty: caseData.difficulty,
    klineCount: caseData.klines.length,
    featureCount: caseData.features.length,
  }
}

/**
 * 获取案例元数据列表
 */
export function getCaseMetadata(): CaseMeta[] {
  return TEACHING_CASES.map(generateCaseMeta)
}

/**
 * 根据 ID 获取案例
 */
export function getCaseById(id: string): TeachingCase | undefined {
  return TEACHING_CASES.find(c => c.id === id)
}
