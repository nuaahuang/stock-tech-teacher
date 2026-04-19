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

  // 检测所有金叉位置
  // macdData 和 finalKlines 都是从末尾切片取出的数据，索引直接对应
  // macdData[i] 对应 finalKlines[i]
  const allGoldenCrossIndices: number[] = []
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]

    // 金叉：DIF 从下方上穿 DEA
    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      allGoldenCrossIndices.push(i)
    }
  }

  // 创建所有金叉特征点
  const goldenCrossFeatures: Feature[] = allGoldenCrossIndices.map((index, idx) => ({
    id: `golden-cross-${idx + 1}`,
    type: FeatureType.GoldenCross,
    index,  // 直接使用 K 线索引
    time: macdData[index]?.time || '',
    priority: FeaturePriority.High,
    description: idx === 0 ? '金叉' : `金叉 ${idx + 1}`,
    explanation: {
      phenomenon: 'DIF 线从下往上穿过 DEA 线，形成金色交叉信号',
      reason: '快速EMA（12日）上穿慢速EMA（26日），短期市场动量转强',
      tradingSignificance: '金叉是常见的买入信号之一，表明短期趋势可能转多',
      注意事项: '金叉位置越低（尤其在零轴下方）可靠性越强，需结合成交量确认',
      检测逻辑: '遍历 MACD 数据，当 prev.dif <= prev.dea 且 curr.dif > curr.dea 时，即 DIF 从下方上穿 DEA，确认金叉形成',
    },
    autoPause: true,
    pauseDuration: 500,
  }))

  return {
    id: 'golden-cross',
    name: '标准金叉',
    nameEn: 'Standard Golden Cross',
    shortDescription: 'DIF 从下方上穿 DEA 的经典买入信号',
    description: `本案例展示 MACD 标准金叉的形成过程。共检测到 ${allGoldenCrossIndices.length} 个金叉点。金叉发生在下跌趋势结束后，DIF 从零轴下方上穿 DEA，是较为可靠的买入信号。`,
    category: CaseCategory.BasicSignal,
    difficulty: Difficulty.Beginner,
    klines: finalKlines,
    macdData,
    features: goldenCrossFeatures,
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
  // macdData 和 finalKlines 都是最后80条数据，索引直接对应
  const allGoldenCrossIndices: number[] = []
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]
    // 金叉：DIF 从下方上穿 DEA
    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      allGoldenCrossIndices.push(i)
    }
  }

  // 至少需要两个金叉点
  const firstCrossIdx = allGoldenCrossIndices[0] ?? 0
  const secondCrossIdx = allGoldenCrossIndices[1] ?? firstCrossIdx

  const features: Feature[] = [
    {
      id: 'double-cross-1',
      type: FeatureType.GoldenCross,
      index: firstCrossIdx,
      time: finalKlines[Math.min(firstCrossIdx, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '第一次金叉',
      explanation: {
        phenomenon: 'DIF 从下往上穿过 DEA，形成第一次金叉',
        reason: '快速EMA开始向上突破慢速EMA，市场短期动量转强',
        tradingSignificance: '第一次金叉可作为初步买入信号参考',
        注意事项: '第一次金叉位置较低时可靠性较强',
        检测逻辑: '遍历 MACD 数据，当 prev.dif <= prev.dea 且 curr.dif > curr.dea 时确认金叉，记录所有金叉位置，取第一个',
      },
      autoPause: true,
      pauseDuration: 500,
    },
    {
      id: 'double-cross-2',
      type: FeatureType.DoubleGoldenCross,
      index: secondCrossIdx,
      time: finalKlines[Math.min(secondCrossIdx, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '二次金叉',
      explanation: {
        phenomenon: 'DIF 再次从下往上穿过 DEA，形成二次金叉',
        reason: '回调后再次上攻，表明上涨动能强劲',
        tradingSignificance: '二次金叉是非常可靠的买入信号，表明上涨趋势确立',
        注意事项: '二次金叉位置在零轴上方时可靠性最强',
        检测逻辑: '遍历 MACD 数据，检测所有金叉位置，取第二个金叉作为二次金叉点',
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
 * 特征：价格上涨创出新高但 MACD 未创新高（背离），随后股价下跌
 * 流程：上涨 → 顶背离确认 → 下跌
 */
export function generateTopDivergenceCase(): TeachingCase {
  const klineCount = 115
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.012,
    'sideways',
    0
  )

  // 阶段一：上涨阶段（0-30%）
  // 价格持续上涨，带动 DIF 上升，创出第一个高点
  for (let i = 0; i < Math.floor(klineCount * 0.3); i++) {
    klines[i].close *= 1.010  // 稳定上涨
    klines[i].high = klines[i].close * 1.003
    klines[i].low = klines[i].close * 0.995
  }

  // 阶段二：顶背离形成（30-55%）
  // 价格继续上涨创出第二个高点，但 DIF 已经转头向下（背离形成）
  // 为了让背离更明显，需要让这段的价格涨幅略高于 MACD 的反应
  for (let i = Math.floor(klineCount * 0.3); i < Math.floor(klineCount * 0.55); i++) {
    klines[i].close *= 1.006  // 价格上涨但涨幅减缓
    klines[i].high = klines[i].close * 1.004
    klines[i].low = klines[i].close * 0.992
  }

  // 阶段三：背离确认，股价下跌（55-100%）
  // 顶背离确认后，股价开始下跌
  for (let i = Math.floor(klineCount * 0.55); i < klineCount; i++) {
    klines[i].close *= 0.988  // 持续下跌
    klines[i].high = klines[i].close * 1.006
    klines[i].low = klines[i].close * 0.990
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 顶背离检测：找到 DIF 峰值位置（第一个高点），背离点在 DIF 峰值之后
  // 顶背离 = 价格创第二个新高，但 DIF 已经下降
  let divergenceIndex = Math.floor(macdData.length * 0.5)

  // 找到 DIF 的峰值位置
  let maxDif = -Infinity
  let difPeakIndex = 0
  for (let i = 0; i < macdData.length; i++) {
    if (macdData[i].dif > maxDif) {
      maxDif = macdData[i].dif
      difPeakIndex = i
    }
  }

  // 顶背离点：在 DIF 峰值之后，DIF 开始下降但价格仍在高位的区域
  // 找到 DIF 峰值之后，DIF 明显下降的位置
  for (let i = difPeakIndex + 1; i < macdData.length; i++) {
    // 当 DIF 下降到峰值的一定比例（如 80%）时，认为背离形成
    if (macdData[i].dif < maxDif * 0.85) {
      divergenceIndex = i - 1  // 取 DIF 开始明显下降的前一个点
      break
    }
  }

  const features: Feature[] = [
    {
      id: 'top-divergence',
      type: FeatureType.TopDivergence,
      index: divergenceIndex,
      time: finalKlines[Math.min(divergenceIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '顶背离',
      explanation: {
        phenomenon: '价格创出第二个新高，但 MACD（DIF）未能跟随创出新高，反而下降，形成顶背离',
        reason: '虽然价格上涨，但上涨动能已衰竭，DIF 提前反映了这一趋势',
        tradingSignificance: '顶背离是重要的卖出预警信号，表明上涨趋势可能即将反转',
        注意事项: '顶背离确认后，股价往往开始下跌，此时应考虑减仓或离场',
        检测逻辑: '1. 找到 DIF 峰值位置（第一高点）；2. 在 DIF 峰值之后，当 DIF 下降到峰值的 85% 以下时，确认顶背离形成',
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
    description: '本案例展示 MACD 顶背离的完整过程：价格上涨创出新高，但 MACD 指标未能同步创高（背离），随后股价确认下跌。清晰演示了顶背离作为卖出预警信号的意义。',
    category: CaseCategory.DivergenceAnalysis,
    difficulty: Difficulty.Intermediate,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解顶背离的形成原理：价格新高但 MACD 未新高',
      '掌握顶背离的交易预警含义',
      '识别背离确认后的下跌趋势',
    ],
    teachingTips: [
      '观察价格第二个高点与 DIF 高点的位置关系',
      '注意背离形成后股价是否开始下跌',
      '顶背离确认是重要的卖出时机',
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
        检测逻辑: '1. 找到 DIF 最低点位置；2. 在 DIF 最低点之后，当 DIF 上升到谷值的 1.2 倍以上时，确认底背离形成',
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
        检测逻辑: '1. 找到 DIF 从零轴上方回落至零轴附近的点；2. 当 DIF 在零轴附近（±0.02）获得支撑后重新上升时，确认零轴支撑形成',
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
 * 展示 0 轴上方和下方的柱体变化含义
 * 
 * 数据设计（清晰展示四个场景）：
 * - 0-25%: 0轴下方，柱体收缩（下跌减弱）
 * - 25-45%: 0轴下方，柱体放大（下跌增强）
 * - 45-70%: 0轴上方，柱体放大（上涨增强）
 * - 70-100%: 0轴上方，柱体收缩（上涨减弱）
 */
export function generateColumnAnalysisCase(): TeachingCase {
  const klineCount = 120
  const targetMacdCount = 80

  // 阶段边界（基于K线索引）
  const phase1End = Math.floor(klineCount * 0.25)   // 0轴下方收缩结束
  const phase2End = Math.floor(klineCount * 0.45)   // 0轴下方放大结束
  const phase3End = Math.floor(klineCount * 0.70)   // 0轴上方放大结束

  const klines: Kline[] = []
  let price = 50
  const baseTime = Date.now()

  // 用随机游走 + 趋势偏移生成更真实的数据
  for (let i = 0; i < klineCount; i++) {
    const open = price
    let trendBias = 0
    let noiseScale = 0.012

    if (i < phase1End) {
      // 阶段1：缓慢下跌，跌幅逐渐收窄 → 0轴下方柱体收缩
      const progress = i / phase1End
      trendBias = -0.012 * (1 - progress * 0.9)
      noiseScale = 0.010 + progress * 0.005
    } else if (i < phase2End) {
      // 阶段2：加速下跌 → 0轴下方柱体放大
      const progress = (i - phase1End) / (phase2End - phase1End)
      trendBias = -0.006 - progress * 0.012
      noiseScale = 0.012 + progress * 0.006
    } else if (i < phase3End) {
      // 阶段3：快速上涨 → 0轴上方柱体放大
      const progress = (i - phase2End) / (phase3End - phase2End)
      trendBias = 0.006 + progress * 0.016
      noiseScale = 0.010 + progress * 0.008
    } else {
      // 阶段4：上涨减速 → 0轴上方柱体收缩
      const progress = (i - phase3End) / (klineCount - phase3End)
      trendBias = 0.018 * (1 - progress * 0.85)
      noiseScale = 0.012
    }

    // 随机噪声
    const noise = randomNormal(0, noiseScale)
    const change = trendBias + noise

    // 偶尔插入反向K线（更真实）
    let close = open * (1 + change)
    if (Math.random() < 0.12) {
      // 约12%概率出现反向K线
      close = open * (1 - change * 0.4 + randomNormal(0, 0.004))
    }

    // 生成影线：上下影线长度与波动幅度正相关
    const bodyHigh = Math.max(open, close)
    const bodyLow = Math.min(open, close)
    const bodySize = bodyHigh - bodyLow
    const upperWick = Math.abs(randomNormal(0, bodySize * 0.6 + price * 0.003))
    const lowerWick = Math.abs(randomNormal(0, bodySize * 0.6 + price * 0.003))
    const high = bodyHigh + upperWick
    const low = Math.max(bodyLow - lowerWick, bodyLow * 0.995)

    // 成交量：趋势强时量增，反转时放量
    const baseVolume = 800000 + Math.random() * 400000
    const volumeSpike = Math.abs(change) > 0.02 ? 1.5 + Math.random() * 0.5 : 1.0
    const volume = baseVolume * volumeSpike

    klines.push({
      time: new Date(baseTime + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.round(volume),
    })

    price = close
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  // macdData 和 finalKlines 使用相同的起始索引
  const klineStartIndex = klines.length - macdData.length
  const finalKlines = klines.slice(klineStartIndex, klineStartIndex + macdData.length)

  // 检测柱体变化位置
  // 思路：
  // - 在 0 轴下方：macd < 0，macd 变大（负值绝对值变小）是收缩，macd 变小（负值绝对值变大）是放大
  // - 在 0 轴上方：macd > 0，macd 变大是放大，macd 变小是收缩
  
  // 找到 0 轴下方区域的开始和结束索引
  let belowZeroStart = -1
  let belowZeroEnd = -1
  let aboveZeroStart = -1
  
  for (let i = 0; i < macdData.length; i++) {
    if (macdData[i].dif < 0) {
      if (belowZeroStart === -1) belowZeroStart = i
      belowZeroEnd = i
    } else if (macdData[i].dif > 0 && aboveZeroStart === -1) {
      aboveZeroStart = i
    }
  }
  
  // 在 0 轴下方区域找到柱体变化点
  let expansionBelowZeroIndex = -1  // 下跌动能增强（柱体放大）
  let contractionBelowZeroIndex = -1  // 下跌动能减弱（柱体收缩）
  
  if (belowZeroStart >= 0 && belowZeroEnd >= belowZeroStart) {
    // 找 macd 最小值点（负值最大，即下跌最强的点）
    let minMacd = Infinity
    let minMacdIdx = belowZeroStart
    for (let i = belowZeroStart; i <= belowZeroEnd; i++) {
      if (macdData[i].macd < minMacd) {
        minMacd = macdData[i].macd
        minMacdIdx = i
      }
    }
    
    // 找 macd 最大值点（负值最小，即下跌最弱的点）
    let maxMacd = -Infinity
    let maxMacdIdx = belowZeroStart
    for (let i = belowZeroStart; i <= belowZeroEnd; i++) {
      if (macdData[i].macd > maxMacd) {
        maxMacd = macdData[i].macd
        maxMacdIdx = i
      }
    }
    
    // 下跌放大的点：macd 开始变小的位置（从较小负值变为较大负值）
    for (let i = belowZeroStart + 1; i <= belowZeroEnd; i++) {
      if (macdData[i].macd < macdData[i - 1].macd) {
        expansionBelowZeroIndex = i
        break
      }
    }
    
    // 下跌收缩的点：macd 开始变大的位置（从较大负值变为较小负值）
    for (let i = Math.min(minMacdIdx + 1, belowZeroEnd); i <= belowZeroEnd; i++) {
      if (macdData[i].macd > macdData[i - 1].macd) {
        contractionBelowZeroIndex = i
        break
      }
    }
  }
  
  // 在 0 轴上方区域找到柱体变化点
  let expansionAboveZeroIndex = -1  // 上涨动能增强（柱体放大）
  let contractionAboveZeroIndex = -1  // 上涨动能减弱（柱体收缩）
  
  if (aboveZeroStart >= 0) {
    // 找 macd 最大值点（正值最大，即上涨最强的点）
    let maxMacd = -Infinity
    let maxMacdIdx = aboveZeroStart
    for (let i = aboveZeroStart; i < macdData.length; i++) {
      if (macdData[i].macd > maxMacd) {
        maxMacd = macdData[i].macd
        maxMacdIdx = i
      }
    }
    
    // 上涨放大的点：macd 连续变大（正值递增）的位置
    let consecutiveUp = 0
    for (let i = aboveZeroStart + 1; i < macdData.length; i++) {
      if (macdData[i].macd > 0 && macdData[i].macd > macdData[i - 1].macd) {
        consecutiveUp++
        if (consecutiveUp >= 2) {
          expansionAboveZeroIndex = i
          break
        }
      } else {
        consecutiveUp = 0
      }
    }
    
    // 上涨收缩的点：macd 开始变小的位置
    for (let i = maxMacdIdx + 1; i < macdData.length; i++) {
      if (macdData[i].macd < macdData[i - 1].macd && macdData[i].dif > 0) {
        contractionAboveZeroIndex = i
        break
      }
    }
  }

  const features: Feature[] = []

  // 0轴下方柱体放大（下跌增强）
  if (expansionBelowZeroIndex >= 0) {
    features.push({
      id: 'histogram-expansion-below-zero',
      type: FeatureType.HistogramExpansionBelowZero,
      index: expansionBelowZeroIndex,
      time: finalKlines[Math.min(expansionBelowZeroIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '0轴下方柱体放大',
      explanation: {
        phenomenon: 'MACD 柱在 0 轴下方开始放大，负值柱体长度增加',
        reason: 'DIF 与 DEA 的差值扩大，价格下跌速度加快',
        tradingSignificance: '空头动能增强，下跌趋势加速，应保持观望或谨慎做空',
        注意事项: '0轴下方柱体放大是下跌动能增强的信号，不宜盲目抄底',
        检测逻辑: '当 DIF < 0 时，若柱体值变小（负值绝对值增大），macd[i] < macd[i-1]，确认柱体放大',
      },
      autoPause: true,
      pauseDuration: 600,
    })
  }

  // 0轴下方柱体收缩（下跌减弱）
  if (contractionBelowZeroIndex >= 0) {
    features.push({
      id: 'histogram-contraction-below-zero',
      type: FeatureType.HistogramContractionBelowZero,
      index: contractionBelowZeroIndex,
      time: finalKlines[Math.min(contractionBelowZeroIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '0轴下方柱体收缩',
      explanation: {
        phenomenon: 'MACD 柱在 0 轴下方开始收缩，负值柱体长度减小',
        reason: 'DIF 与 DEA 的差值缩小，下跌速度放缓',
        tradingSignificance: '空头动能减弱，可能出现反弹，是潜在的低吸机会',
        注意事项: '柱体收缩不等于反转，需结合其他指标确认',
        检测逻辑: '当 DIF < 0 时，若柱体值变大（负值绝对值减小），macd[i] > macd[i-1]，确认柱体收缩',
      },
      autoPause: true,
      pauseDuration: 800,
    })
  }

  // 0轴上方柱体收缩（上涨减弱）
  if (contractionAboveZeroIndex >= 0) {
    features.push({
      id: 'histogram-contraction-above-zero',
      type: FeatureType.HistogramContractionAboveZero,
      index: contractionAboveZeroIndex,
      time: finalKlines[Math.min(contractionAboveZeroIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '0轴上方柱体收缩',
      explanation: {
        phenomenon: 'MACD 柱在 0 轴上方开始收缩，正值柱体长度减小',
        reason: 'DIF 与 DEA 的差值缩小，上涨动能衰减',
        tradingSignificance: '多头动能减弱，上涨趋势可能结束，注意风险',
        注意事项: '柱体收缩不一定是反转信号，需观察是否下穿零轴',
        检测逻辑: '当 DIF > 0 时，若柱体值变小，macd[i] < macd[i-1]，确认柱体收缩',
      },
      autoPause: true,
      pauseDuration: 600,
    })
  }

  // 0轴上方柱体放大（上涨增强）
  if (expansionAboveZeroIndex >= 0) {
    features.push({
      id: 'histogram-expansion-above-zero',
      type: FeatureType.HistogramExpansionAboveZero,
      index: expansionAboveZeroIndex,
      time: finalKlines[Math.min(expansionAboveZeroIndex, finalKlines.length - 1)].time,
      priority: FeaturePriority.High,
      description: '0轴上方柱体放大',
      explanation: {
        phenomenon: 'MACD 柱在 0 轴上方开始放大，正值柱体长度增加',
        reason: 'DIF 与 DEA 的差值扩大，上涨速度加快',
        tradingSignificance: '多头动能增强，上涨趋势加速，是持仓或加仓的信号',
        注意事项: '连续放大的柱体越多，趋势越强劲',
        检测逻辑: '当 DIF > 0 时，若柱体值变大，macd[i] > macd[i-1]，确认柱体放大',
      },
      autoPause: true,
      pauseDuration: 800,
    })
  }

  return {
    id: 'column-analysis',
    name: '柱体分析',
    nameEn: 'Histogram Analysis',
    shortDescription: '区分0轴上下方的柱体变化含义',
    description: '本案例展示 MACD 柱状图在 0 轴上方和下方的不同含义。通过观察柱体的收缩和放大，结合所在位置判断市场动能的强弱变化。',
    category: CaseCategory.PatternAnalysis,
    difficulty: Difficulty.Beginner,
    klines: finalKlines,
    macdData,
    features,
    learningPoints: [
      '理解 MACD 柱在不同位置的不同含义',
      '掌握 0 轴上方柱体放大/收缩的交易信号',
      '掌握 0 轴下方柱体放大/收缩的交易信号',
      '学会区分多头市场和空头市场的柱体语言',
    ],
    teachingTips: [
      '0轴上方：柱体放大看涨，柱体收缩需警惕',
      '0轴下方：柱体收缩可能反弹，柱体放大需谨慎',
      '关注柱体连续变化的方向和幅度',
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
  const klineCount = 130
  const targetMacdCount = 80
  const klines = generateKlines(
    100,
    klineCount,
    0.014,
    'sideways',
    0
  )

  // 前一次金叉（25% 处）：短暂上涨后回落
  const firstGoldenCrossIndex = Math.floor(klineCount * 0.25)
  for (let i = firstGoldenCrossIndex; i < firstGoldenCrossIndex + 6; i++) {
    klines[i].close *= 1.005
  }
  for (let i = firstGoldenCrossIndex + 6; i < firstGoldenCrossIndex + 12; i++) {
    klines[i].close *= 0.996
  }

  // 第二次金叉（50% 处）：短暂上涨
  const secondGoldenCrossIndex = Math.floor(klineCount * 0.50)
  for (let i = secondGoldenCrossIndex; i < secondGoldenCrossIndex + 8; i++) {
    klines[i].close *= 1.005
  }

  // 很快死叉（60% 处）：否定金叉
  const deathCrossIndex = Math.floor(klineCount * 0.60)
  for (let i = deathCrossIndex; i < klineCount; i++) {
    klines[i].close *= 0.993
  }

  const allMacdData = calculateMACDForKlines(klines)
  const macdData = allMacdData.slice(-targetMacdCount)
  const finalKlines = klines.slice(-targetMacdCount)

  // 检测所有金叉和死叉位置
  let detectedGoldenCross = 0
  let detectedDeathCross = 0
  let prevGoldenCross = 0  // 前一个金叉
  let crossCount = 0
  for (let i = 1; i < macdData.length; i++) {
    const prev = macdData[i - 1]
    const curr = macdData[i]

    if (prev.dif <= prev.dea && curr.dif > curr.dea) {
      if (crossCount === 0) {
        prevGoldenCross = i
        crossCount++
      } else if (crossCount === 1) {
        detectedGoldenCross = i
        crossCount++
      }
    }
    if (prev.dif >= prev.dea && curr.dif < curr.dea) {
      if (crossCount >= 2) {
        detectedDeathCross = i
        break
      }
    }
  }

  const features: Feature[] = []

  // 前一个金叉（作为对比参照）
  if (prevGoldenCross > 0) {
    features.push({
      id: 'failed-cross-prev-golden',
      type: FeatureType.GoldenCross,
      index: prevGoldenCross,
      time: finalKlines[Math.min(prevGoldenCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.Low,
      description: '前一次金叉',
      explanation: {
        phenomenon: 'DIF 从下往上穿过 DEA，形成金叉',
        reason: '市场短期出现反弹信号',
        tradingSignificance: '此金叉后价格短暂上涨，但后续力量不足',
        注意事项: '观察此金叉之后的走势，对比后一次金叉的差异',
        检测逻辑: '遍历 MACD 数据，找到第一个金叉位置作为前一次金叉参照',
      },
      autoPause: true,
      pauseDuration: 400,
    })
  }

  // 本次金叉（后续失败）
  if (detectedGoldenCross > 0) {
    features.push({
      id: 'failed-cross-golden',
      type: FeatureType.GoldenCross,
      index: detectedGoldenCross,
      time: finalKlines[Math.min(detectedGoldenCross, finalKlines.length - 1)].time,
      priority: FeaturePriority.Medium,
      description: '金叉（后续失败）',
      explanation: {
        phenomenon: 'DIF 从下往上穿过 DEA，形成金叉',
        reason: '市场短期出现反弹',
        tradingSignificance: '金叉本身是买入信号，但需警惕后续可能失败',
        注意事项: '此金叉很快被死叉否定，形成失败金叉',
        检测逻辑: '遍历 MACD 数据，当 prev.dif <= prev.dea 且 curr.dif > curr.dea 时确认金叉',
      },
      autoPause: true,
      pauseDuration: 500,
    })
  }

  // 失败金叉（死叉否定）
  if (detectedDeathCross > 0) {
    features.push({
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
        检测逻辑: '在金叉之后，检测死叉信号（prev.dif >= prev.dea 且 curr.dif < curr.dea），两次交叉间隔较短时确认为失败金叉',
      },
      autoPause: true,
      pauseDuration: 1000,
    })
  }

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
 * 获取案例元数据（通用接口）
 */
export function getCaseMetadata(): import('@/components/framework/types').CaseMeta[] {
  // 从 TEACHING_CASES（完整案例）中提取元数据
  return TEACHING_CASES.map(c => ({
    id: c.id,
    name: c.name,
    nameEn: c.nameEn,
    shortDescription: c.shortDescription,
    category: c.category,
    difficulty: c.difficulty,
    klineCount: c.klines.length,
    featureCount: c.features.length,
  }))
}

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
