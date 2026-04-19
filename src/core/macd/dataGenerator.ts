/**
 * MACD 教学案例模拟数据生成器
 * 生成符合教学要求的 K 线数据和 MACD 指标数据
 * 严格遵循宪法 v1.0：所有数据必须标注水印，无未来函数
 */

import type {
  Kline,
  MACDIndicator,
  MACDParams,
  TeachingCase,
  TeachingCaseMeta,
  Feature,
} from './types'
import {
  FeatureType,
  FeaturePriority,
  CaseCategory,
  Difficulty,
  DEFAULT_MACD_PARAMS,
  WATERMARK_TEXT,
} from './types'
import { calculateEMAByPrice } from '../indicators/macd'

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
 * 生成时间戳序列（lightweight-charts 格式：yyyy-mm-dd，按天递增）
 */
function generateTimeSeries(startTime: number, bars: number, intervalMinutes: number = 60): string[] {
  const times: string[] = []
  for (let i = 0; i < bars; i++) {
    // 按天递增，确保唯一性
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
    // 趋势因子
    let trendFactor = 0
    if (trend === 'up') {
      trendFactor = trendStrength
    } else if (trend === 'down') {
      trendFactor = -trendStrength
    }

    // 价格变动
    const change = randomNormal(0, volatility) + trendFactor
    const open = price
    const close = price * (1 + change)

    // 随机生成高低价
    const highExtra = Math.abs(randomNormal(0, volatility / 2))
    const lowExtra = Math.abs(randomNormal(0, volatility / 2))

    const high = Math.max(open, close) * (1 + highExtra)
    const low = Math.min(open, close) * (1 - lowExtra)

    // 成交量（与价格变动幅度相关）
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

// ============================================
// MACD 计算
// ============================================

/**
 * 计算 MACD 指标
 */
function calculateMACDForKlines(
  klines: Kline[],
  params: MACDParams = DEFAULT_MACD_PARAMS
): MACDIndicator[] {
  const closes = klines.map(k => k.close)
  const { fastPeriod, slowPeriod, signalPeriod } = params

  if (closes.length < slowPeriod) return []

  // 计算 EMA
  const fastEMA = calculateEMAByPrice(closes, fastPeriod)
  const slowEMA = calculateEMAByPrice(closes, slowPeriod)

  // 计算 DIF
  const offset = slowPeriod - fastPeriod
  const difValues: number[] = []
  for (let i = 0; i < slowEMA.length; i++) {
    difValues.push(fastEMA[i + offset] - slowEMA[i])
  }

  // 计算 DEA
  const deaValues = calculateEMAByPrice(difValues, signalPeriod)

  // 构建 MACD 数据
  const signalOffset = signalPeriod - 1
  const macdData: MACDIndicator[] = []

  for (let i = 0; i < deaValues.length; i++) {
    const difIndex = i + signalOffset
    const klineIndex = difIndex + slowPeriod - 1

    if (klineIndex >= klines.length) break

    macdData.push({
      time: klines[klineIndex].time,
      dif: Number(difValues[difIndex].toFixed(4)),
      dea: Number(deaValues[i].toFixed(4)),
      macd: Number((difValues[difIndex] - deaValues[i]).toFixed(4)),
    })
  }

  return macdData
}

// ============================================
// 标准金叉案例
// ============================================

/**
 * 生成标准金叉教学案例
 * 特征：DIF 从下方上穿 DEA，形成金叉
 */
export function generateGoldenCrossCase(): TeachingCase {
  // K线数量要比MACD多，以MACD(12,26,9)需要至少35根K线计算
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100, // 基础价格
    klineCount,
    0.015, // 波动率
    'up', // 上涨趋势
    0.002 // 趋势强度
  )

  // 确保在后期形成金叉
  // 在 60% 处开始上涨
  const goldenCrossIndex = Math.floor(klineCount * 0.6)
  for (let i = goldenCrossIndex; i < klineCount; i++) {
    klines[i].close *= 1.01
    klines[i].high = klines[i].close * 1.005
  }

  const allMacdData = calculateMACDForKlines(klines)
  // 只取最后80条MACD数据
  const macdData = allMacdData.slice(-targetMacdCount)
  // 只取最后80条K线数据
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测实际金叉位置
  let detectedGoldenCrossIndex = goldenCrossIndex
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]

    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      detectedGoldenCrossIndex = i + 26 + 9 - 1
      break
    }
  }

  // 创建金叉特征点
  const goldenCrossFeature: Feature = {
    id: 'golden-cross-main',
    type: FeatureType.GoldenCross,
    index: detectedGoldenCrossIndex,
    time: finalKlines[Math.min(detectedGoldenCrossIndex, finalKlines.length - 1)].time,
    priority: FeaturePriority.High,
    description: '标准金叉',
    explanation: {
      phenomenon: 'DIF 线从下往上穿过 DEA 线，形成金色交叉信号',
      reason: '快速EMA（12日）上穿慢速EMA（26日），短期市场动量转强',
      tradingSignificance: '金叉是常见的买入信号之一，表明短期趋势可能转多',
      注意事项: '金叉位置越低（尤其在零轴下方）可靠性越强，需结合成交量确认',
    },
    autoPause: true,
    pauseDuration: 500,
  }

  const features: Feature[] = [goldenCrossFeature]

  return {
    id: 'golden-cross',
    name: '标准金叉',
    nameEn: 'Standard Golden Cross',
    shortDescription: 'DIF 从下方上穿 DEA 的经典买入信号',
    description: '本案例展示 MACD 标准金叉的形成过程。金叉发生在下跌趋势结束后，DIF 从零轴下方上穿 DEA，是较为可靠的买入信号。',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解金叉的形成原理',
      '掌握金叉的交易信号含义',
      '学会在图表上识别金叉位置',
    ],
    teachingTips: [
      '关注金叉形成时的 DIF 和 DEA 的相对位置',
      '注意金叉是否在零轴附近形成',
      '结合成交量确认信号的可靠性',
    ],
    tradingAdvice: '金叉信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 案例元数据生成
// ============================================

/**
 * 生成案例元数据
 */
export function generateCaseMeta(caseData: TeachingCase): TeachingCaseMeta {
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

// ============================================
// 二次金叉案例
// ============================================

/**
 * 生成二次金叉教学案例
 * 特征：DIF 在零轴上方形成两次金叉
 */
export function generateDoubleCrossCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.012,
    'up',
    0.0015
  )

  // 确保形成两次金叉
  // 第一次金叉在 40% 处
  const firstCrossIndex = Math.floor(klineCount * 0.4)
  for (let i = firstCrossIndex; i < firstCrossIndex + 15; i++) {
    klines[i].close *= 0.995
    klines[i].low = klines[i].close * 0.99
  }

  // 第二次金叉在 70% 处
  const secondCrossIndex = Math.floor(klineCount * 0.7)
  for (let i = secondCrossIndex; i < klineCount; i++) {
    klines[i].close *= 1.012
    klines[i].high = klines[i].close * 1.005
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测金叉位置
  let detectedFirstCross = firstCrossIndex
  let detectedSecondCross = secondCrossIndex
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]
    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      if (detectedFirstCross === firstCrossIndex) {
        detectedFirstCross = i + 26 + 9 - 1
      } else if (detectedSecondCross === secondCrossIndex) {
        detectedSecondCross = i + 26 + 9 - 1
        break
      }
    }
  }

  const features: Feature[] = [
    {
      id: 'double-cross-1',
      type: FeatureType.GoldenCross,
      index: detectedFirstCross,
      time: finalKlines[Math.min(detectedFirstCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '第一次金叉',
      explanation: {
        phenomenon: 'DIF 从下往上穿过 DEA，形成第一次金叉',
        reason: '快速EMA开始向上突破慢速EMA，市场短期动量转强',
        tradingSignificance: '第一次金叉可作为初步买入信号参考',
        注意事项: '第一次金叉位置较低时可靠性较强',
      },
      autoPause: true,
      pauseDuration: 500,
    },
    {
      id: 'double-cross-2',
      type: FeatureType.DoubleGoldenCross,
      index: detectedSecondCross,
      time: finalKlines[Math.min(detectedSecondCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '二次金叉',
      explanation: {
        phenomenon: 'DIF 再次从下往上穿过 DEA，形成二次金叉',
        reason: '回调后再次上攻，表明上涨动能强劲',
        tradingSignificance: '二次金叉是非常可靠的买入信号，表明上涨趋势确立',
        注意事项: '二次金叉位置在零轴上方时可靠性最强',
      },
      autoPause: true,
      pauseDuration: 800,
    },
  ]

  return {
    id: 'double-cross',
    name: '二次金叉',
    nameEn: 'Double Golden Cross',
    shortDescription: 'DIF 在零轴上方形成两次金叉的强势信号',
    description: '本案例展示 MACD 二次金叉的形成过程。第一次金叉后价格回调，DIF 回落但不破零轴，再次上攻形成二次金叉，是较强的买入信号。',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Elementary,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解二次金叉的形成条件',
      '掌握二次金叉的交易信号含义',
      '学会识别强势二次金叉',
    ],
    teachingTips: [
      '关注两次金叉之间 DIF 的回落幅度',
      '注意二次金叉是否在零轴上方',
      '结合成交量确认信号可靠性',
    ],
    tradingAdvice: '二次金叉信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 顶背离案例
// ============================================

/**
 * 生成顶背离教学案例
 * 特征：价格创新高但 MACD 未创新高
 */
export function generateTopDivergenceCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.015,
    'up',
    0.002
  )

  // 构建顶背离形态
  // 上涨段（0-30%）：价格上涨，DIF 上升
  for (let i = 0; i < klineCount * 0.3; i++) {
    klines[i].close *= 1.008
  }

  // 高位震荡（30-70%）：价格继续创新高，但 DIF 开始下降
  const peakPrice1Index = Math.floor(klineCount * 0.3)
  const peakPrice2Index = Math.floor(klineCount * 0.6)
  for (let i = peakPrice1Index; i < klineCount * 0.5; i++) {
    klines[i].close *= 1.003
  }
  // 价格创出真正的高点
  for (let i = Math.floor(klineCount * 0.5); i < klineCount * 0.7; i++) {
    klines[i].close *= 1.004
  }

  // 下跌段（70-100%）
  for (let i = Math.floor(klineCount * 0.7); i < klineCount; i++) {
    klines[i].close *= 0.99
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测背离
  let divergenceIndex = Math.floor(klineCount * 0.6)

  const features: Feature[] = [
    {
      id: 'top-divergence',
      type: FeatureType.TopDivergence,
      index: divergenceIndex,
      time: finalKlines[Math.min(divergenceIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '顶背离',
      explanation: {
        phenomenon: '价格创出新高，但 MACD 指标未能跟随创出新高，形成顶背离',
        reason: '上涨动能衰竭，快慢线之间的差值开始缩小',
        tradingSignificance: '顶背离是重要的卖出预警信号，表明上涨趋势可能反转',
        注意事项: '顶背离需要多次确认才有较高可靠性',
      },
      autoPause: true,
      pauseDuration: 1000,
    },
  ]

  return {
    id: 'top-divergence',
    name: '顶背离',
    nameEn: 'Top Divergence',
    shortDescription: '价格创新高但 MACD 未创新高的卖出信号',
    description: '本案例展示 MACD 顶背离的形成过程。价格持续上涨创出新高，但 MACD 指标未能同步创高，形成背离，是较强的卖出预警信号。',
    category: CaseCategory.DivergenceAnalysis,
    difficulty: Difficulty.Intermediate,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解顶背离的形成原理',
      '掌握顶背离的交易预警含义',
      '学会在图表上识别顶背离',
    ],
    teachingTips: [
      '关注价格高点与 MACD 高点的对应关系',
      '注意背离需要至少两个高点确认',
      '结合其他指标综合判断',
    ],
    tradingAdvice: '顶背离信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 底背离案例
// ============================================

/**
 * 生成底背离教学案例
 * 特征：价格创新低但 MACD 未创新低
 */
export function generateBottomDivergenceCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.015,
    'down',
    0.002
  )

  // 构建底背离形态
  // 下跌段（0-40%）：价格持续下跌
  for (let i = 0; i < klineCount * 0.4; i++) {
    klines[i].close *= 0.99
  }

  // 筑底段（40-70%）：价格震荡，但 MACD 开始回升
  for (let i = Math.floor(klineCount * 0.4); i < klineCount * 0.7; i++) {
    klines[i].close *= 1.001
  }

  // 反弹段（70-100%）：价格回升
  for (let i = Math.floor(klineCount * 0.7); i < klineCount; i++) {
    klines[i].close *= 1.006
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测背离位置
  let divergenceIndex = Math.floor(klineCount * 0.6)

  const features: Feature[] = [
    {
      id: 'bottom-divergence',
      type: FeatureType.BottomDivergence,
      index: divergenceIndex,
      time: finalKlines[Math.min(divergenceIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '底背离',
      explanation: {
        phenomenon: '价格创出新低，但 MACD 指标未能跟随创出新低，形成底背离',
        reason: '下跌动能衰竭，MACD 开始回升',
        tradingSignificance: '底背离是重要的买入预警信号，表明下跌趋势可能反转',
        注意事项: '底背离需要结合成交量确认有效性',
      },
      autoPause: true,
      pauseDuration: 1000,
    },
  ]

  return {
    id: 'bottom-divergence',
    name: '底背离',
    nameEn: 'Bottom Divergence',
    shortDescription: '价格创新低但 MACD 未创新低的买入信号',
    description: '本案例展示 MACD 底背离的形成过程。价格持续下跌创出新低，但 MACD 指标未能同步创新低，形成背离，是潜在的买入信号。',
    category: CaseCategory.DivergenceAnalysis,
    difficulty: Difficulty.Intermediate,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解底背离的形成原理',
      '掌握底背离的交易预警含义',
      '学会在图表上识别底背离',
    ],
    teachingTips: [
      '关注价格低点与 MACD 低点的对应关系',
      '注意背离需要等待价格确认',
      '底背离在零轴下方时信号更强',
    ],
    tradingAdvice: '底背离信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 零轴支撑案例
// ============================================

/**
 * 生成零轴支撑教学案例
 * 特征：MACD 在零轴附近获得支撑后反弹
 */
export function generateZeroAxisSupportCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.013,
    'up',
    0.001
  )

  // 上涨后回调（30-60%）：DIF 回落至零轴附近
  for (let i = Math.floor(klineCount * 0.3); i < klineCount * 0.55; i++) {
    klines[i].close *= 0.995
  }

  // 在零轴附近获得支撑（55-70%）
  for (let i = Math.floor(klineCount * 0.55); i < klineCount * 0.7; i++) {
    klines[i].close *= 1.002
  }

  // 再次上涨（70-100%）
  for (let i = Math.floor(klineCount * 0.7); i < klineCount; i++) {
    klines[i].close *= 1.008
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 找到零轴支撑位置
  let supportIndex = Math.floor(klineCount * 0.6)

  const features: Feature[] = [
    {
      id: 'zero-axis-support',
      type: FeatureType.ZeroAxisSupport,
      index: supportIndex,
      time: finalKlines[Math.min(supportIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '零轴支撑',
      explanation: {
        phenomenon: 'DIF 在回落至零轴附近时获得支撑，随后重新上升',
        reason: '零轴是多空分界线，在此处获得支撑表明多方力量仍强',
        tradingSignificance: '零轴支撑是加仓或买入的参考信号',
        注意事项: '需等待 DIF 重新向上拐头才能确认支撑有效',
      },
      autoPause: true,
      pauseDuration: 800,
    },
  ]

  return {
    id: 'zero-axis-support',
    name: '零轴支撑',
    nameEn: 'Zero Axis Support',
    shortDescription: 'MACD 在零轴附近获得支撑的回调买入信号',
    description: '本案例展示 MACD 在零轴附近获得支撑的形态。价格上涨后回调，DIF 回落至零轴附近时受到支撑，表明上涨趋势未变。',
    category: CaseCategory.PatternAnalysis,
    difficulty: Difficulty.Elementary,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解零轴支撑的形成条件',
      '掌握零轴支撑的交易参考含义',
      '学会识别有效的零轴支撑',
    ],
    teachingTips: [
      '关注 DIF 回落至零轴时的价格表现',
      '注意支撑需要价格和指标的配合确认',
      '零轴支撑在上涨趋势中可靠性较高',
    ],
    tradingAdvice: '零轴支撑信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 柱体分析案例
// ============================================

/**
 * 生成柱体分析教学案例
 * 特征：MACD 柱由收缩转为放大的过程
 */
export function generateColumnAnalysisCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.015,
    'up',
    0.002
  )

  // 柱体收缩阶段（20-50%）
  for (let i = Math.floor(klineCount * 0.2); i < klineCount * 0.5; i++) {
    klines[i].close *= 0.998
  }

  // 柱体放大阶段（50-80%）
  for (let i = Math.floor(klineCount * 0.5); i < klineCount; i++) {
    klines[i].close *= 1.012
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测柱体变化位置
  let contractionIndex = Math.floor(klineCount * 0.4)
  let expansionIndex = Math.floor(klineCount * 0.6)

  const features: Feature[] = [
    {
      id: 'histogram-contraction',
      type: FeatureType.HistogramContraction,
      index: contractionIndex,
      time: finalKlines[Math.min(contractionIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.Low,
      description: '柱体收缩',
      explanation: {
        phenomenon: 'MACD 柱开始收缩，表明上涨动能减弱',
        reason: 'DIF 与 DEA 之间的差值开始缩小',
        tradingSignificance: '柱体收缩是趋势减缓的信号',
        注意事项: '柱体收缩不一定是反转信号',
      },
      autoPause: true,
      pauseDuration: 500,
    },
    {
      id: 'histogram-expansion',
      type: FeatureType.HistogramExpansion,
      index: expansionIndex,
      time: finalKlines[Math.min(expansionIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '柱体放大',
      explanation: {
        phenomenon: 'MACD 柱开始放大，表明上涨动能重新增强',
        reason: 'DIF 与 DEA 之间的差值重新扩大',
        tradingSignificance: '柱体放大是趋势加速的信号',
        注意事项: '连续放大的柱子数量越多，趋势越强劲',
      },
      autoPause: true,
      pauseDuration: 800,
    },
  ]

  return {
    id: 'column-analysis',
    name: '柱体分析',
    nameEn: 'Histogram Analysis',
    shortDescription: 'MACD 柱由收缩转为放大的动量分析',
    description: '本案例展示 MACD 柱状图的分析方法。通过观察柱体的收缩和放大，可以判断市场动能的强弱变化。',
    category: CaseCategory.PatternAnalysis,
    difficulty: Difficulty.Beginner,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解 MACD 柱的含义',
      '掌握柱体收缩和放大的含义',
      '学会用柱体判断动能变化',
    ],
    teachingTips: [
      '关注柱体颜色的变化',
      '注意连续柱体的长度变化',
      '柱体在零轴上方和下方意义不同',
    ],
    tradingAdvice: '柱体分析仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 失败金叉案例
// ============================================

/**
 * 生成失败金叉教学案例
 * 特征：金叉后很快死叉，形成失败金叉
 */
export function generateFailedCrossCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.014,
    'sideways',
    0
  )

  // 金叉形成（40% 处）
  const goldenCrossIndex = Math.floor(klineCount * 0.4)
  for (let i = goldenCrossIndex; i < goldenCrossIndex + 8; i++) {
    klines[i].close *= 1.005
  }

  // 很快死叉（50% 处）
  const deathCrossIndex = Math.floor(klineCount * 0.5)
  for (let i = deathCrossIndex; i < klineCount; i++) {
    klines[i].close *= 0.992
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测失败金叉
  let detectedGoldenCross = goldenCrossIndex
  let detectedDeathCross = deathCrossIndex
  let crossCount = 0
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]

    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      if (crossCount === 0) {
        detectedGoldenCross = i + 26 + 9 - 1
        crossCount++
      }
    }
    if (prev.dif >= prev.dea && curr.dif < curr.dea) {
      if (crossCount === 1) {
        detectedDeathCross = i + 26 + 9 - 1
        break
      }
    }
  }

  const features: Feature[] = [
    {
      id: 'failed-cross-golden',
      type: FeatureType.GoldenCross,
      index: detectedGoldenCross,
      time: finalKlines[Math.min(detectedGoldenCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '金叉（后续失败）',
      explanation: {
        phenomenon: 'DIF 从下往上穿过 DEA，形成金叉',
        reason: '市场短期出现反弹',
        tradingSignificance: '金叉本身是买入信号',
        注意事项: '此金叉将很快被证明是失败信号',
      },
      autoPause: true,
      pauseDuration: 500,
    },
    {
      id: 'failed-cross-death',
      type: FeatureType.FailedGoldenCross,
      index: detectedDeathCross,
      time: finalKlines[Math.min(detectedDeathCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '失败金叉',
      explanation: {
        phenomenon: '金叉形成后很快又出现死叉，金叉信号失败',
        reason: '多方力量不足，无法维持上涨',
        tradingSignificance: '失败金叉是重要的止损信号',
        注意事项: '金叉后 DIF 快速回落至零轴下方是失败金叉的典型特征',
      },
      autoPause: true,
      pauseDuration: 1000,
    },
  ]

  return {
    id: 'failed-cross',
    name: '失败金叉',
    nameEn: 'Failed Golden Cross',
    shortDescription: '金叉后很快死叉的失败信号',
    description: '本案例展示 MACD 失败金叉的形成过程。金叉形成后，由于多方力量不足，价格很快回落导致死叉，是重要的止损参考。',
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Elementary,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解失败金叉的形成条件',
      '掌握失败金叉的止损参考意义',
      '学会识别潜在失败金叉',
    ],
    teachingTips: [
      '关注金叉后 DIF 的走势',
      '注意金叉位置是否在零轴下方',
      '失败金叉通常伴随着成交量萎缩',
    ],
    tradingAdvice: '失败金叉信号仅供参考，不构成投资建议。实际交易需结合市场环境、风险管理等因素综合判断。',
    dataSource: WATERMARK_TEXT,
    createdAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

// ============================================
// 教学案例库
// ============================================

/**
 * 教学案例预生成
 */
export const TEACHING_CASES: TeachingCase[] = [
  generateGoldenCrossCase(),
  generateDoubleCrossCase(),
  generateTopDivergenceCase(),
  generateBottomDivergenceCase(),
  generateZeroAxisSupportCase(),
  generateColumnAnalysisCase(),
  generateFailedCrossCase(),
]

/**
 * 案例元数据列表
 */
export const CASE_METADATA: TeachingCaseMeta[] = TEACHING_CASES.map(generateCaseMeta)

/**
 * 根据 ID 获取案例
 */
export function getCaseById(id: string): TeachingCase | undefined {
  return TEACHING_CASES.find(c => c.id === id)
}

/**
 * 根据分类获取案例
 */
export function getCasesByCategory(category: CaseCategory): TeachingCase[] {
  return TEACHING_CASES.filter(c => c.category === category)
}

/**
 * 根据难度获取案例
 */
export function getCasesByDifficulty(difficulty: Difficulty): TeachingCase[] {
  return TEACHING_CASES.filter(c => c.difficulty === difficulty)
}

// ============================================
// 数据导出
// ============================================

/**
 * 导出案例为 JSON 格式
 */
export function exportCaseToJSON(caseData: TeachingCase): string {
  return JSON.stringify(caseData, null, 2)
}

/**
 * 验证案例数据完整性
 */
export function validateCaseData(caseData: TeachingCase): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!caseData.id) errors.push('案例ID不能为空')
  if (!caseData.name) errors.push('案例名称不能为空')
  if (!caseData.klines || caseData.klines.length === 0) errors.push('K线数据不能为空')
  if (!caseData.macdData || caseData.macdData.length === 0) errors.push('MACD数据不能为空')

  // 验证水印
  if (!caseData.dataSource.includes(WATERMARK_TEXT)) {
    errors.push('数据来源必须包含水印标注')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
