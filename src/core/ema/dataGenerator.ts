// EMA 数据生成器

import { EMAFeatureType, EMATeachingCase, EMACaseMeta, WATERMARK_TEXT } from './types'
import { calculateEMAForKlines, detectEmaGoldenCross, detectEmaDeathCross, detectEmaBullishAlignment, detectEmaBearishAlignment, detectEmaSupport, detectDivergence } from '../indicators/ema'

// 生成时间戳序列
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

// 生成符合正态分布的随机数
function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * stdDev
}

// 生成 K 线数据
function generateKlines(
  basePrice: number,
  bars: number,
  volatility: number = 0.02,
  trend: 'up' | 'down' | 'sideways' = 'sideways',
  trendStrength: number = 0.001
): any[] {
  const klines: any[] = []
  let price = basePrice
  const times = generateTimeSeries(Date.now() - bars * 24 * 60 * 60 * 1000, bars)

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

// 生成 EMA 多头排列案例
export function generateEmaBullishAlignmentCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'up', 0.002)

  // 确保形成多头排列：在 40% 处开始持续上涨
  const alignmentStart = Math.floor(klineCount * 0.4)
  for (let i = alignmentStart; i < klineCount; i++) {
    klines[i].close *= 1.008
    klines[i].high = klines[i].close * 1.003
  }

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59 // EMA60 需要 60 根 K 线
  const alignedKlines = klines.slice(sliceOffset)

  // 提取 EMA 数据
  const ema5 = emaData.map(e => e.ema5)
  const ema10 = emaData.map(e => e.ema10)
  const ema20 = emaData.map(e => e.ema20)
  const ema60 = emaData.map(e => e.ema60)
  
  // 检测多头排列
  const bullishAlignmentIndices = detectEmaBullishAlignment(ema5, ema10, ema20, ema60)
  const rawIndex = bullishAlignmentIndices[bullishAlignmentIndices.length - 1] || 10
  const featureIndex = Math.max(0, rawIndex - sliceOffset) // 转换为截断后 klines 的索引
  
  const features = [{
    index: featureIndex,
    type: EMAFeatureType.BullishAlignment,
    description: 'EMA 多头排列',
    explanation: {
      phenomenon: 'EMA5 > EMA10 > EMA20 > EMA60，所有均线呈向上发散状态',
      reason: '价格持续上涨，短期均线跟随价格上涨速度快于长期均线',
      tradingSignificance: '多头趋势确认，可考虑买入或持有',
      '检测逻辑': '检测 EMA5 > EMA10 > EMA20 > EMA60 的状态'
    },
    highlightStyle: {
      klineBorderColor: '#10B981',
      lineColor: '#10B981'
    }
  }]
  
  return {
    id: 'ema-bullish-alignment',
    name: 'EMA 多头排列',
    nameEn: 'EMA Bullish Alignment',
    shortDescription: '展示 EMA 多头排列的典型形态',
    category: 'basic_signal',
    difficulty: 'beginner',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '多头排列的识别方法',
      '多头排列的市场含义',
      '多头排列的交易策略'
    ],
    teachingTips: [
      '多头排列是强烈的买入信号',
      '可结合成交量确认多头排列的有效性',
      '多头排列中价格回踩 EMA 是较好的买入机会'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 空头排列案例
export function generateEmaBearishAlignmentCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'down', 0.002)

  // 确保形成空头排列：在 40% 处开始持续下跌
  const alignmentStart = Math.floor(klineCount * 0.4)
  for (let i = alignmentStart; i < klineCount; i++) {
    klines[i].close *= 0.992
    klines[i].low = klines[i].close * 0.997
  }

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)

  // 提取 EMA 数据
  const ema5 = emaData.map(e => e.ema5)
  const ema10 = emaData.map(e => e.ema10)
  const ema20 = emaData.map(e => e.ema20)
  const ema60 = emaData.map(e => e.ema60)
  
  // 检测空头排列
  const bearishAlignmentIndices = detectEmaBearishAlignment(ema5, ema10, ema20, ema60)
  const rawIndex = bearishAlignmentIndices[bearishAlignmentIndices.length - 1] || 10
  const featureIndex = rawIndex - sliceOffset
  
  const features = [{
    index: featureIndex,
    type: EMAFeatureType.BearishAlignment,
    description: 'EMA 空头排列',
    explanation: {
      phenomenon: 'EMA5 < EMA10 < EMA20 < EMA60，所有均线呈向下发散状态',
      reason: '价格持续下跌，短期均线跟随价格下跌速度快于长期均线',
      tradingSignificance: '空头趋势确认，可考虑卖出或做空',
      '检测逻辑': '检测 EMA5 < EMA10 < EMA20 < EMA60 的状态'
    },
    highlightStyle: {
      klineBorderColor: '#EF4444',
      lineColor: '#EF4444'
    }
  }]
  
  return {
    id: 'ema-bearish-alignment',
    name: 'EMA 空头排列',
    nameEn: 'EMA Bearish Alignment',
    shortDescription: '展示 EMA 空头排列的典型形态',
    category: 'basic_signal',
    difficulty: 'beginner',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '空头排列的识别方法',
      '空头排列的市场含义',
      '空头排列的交易策略'
    ],
    teachingTips: [
      '空头排列是强烈的卖出信号',
      '可结合成交量确认空头排列的有效性',
      '空头排列中价格反弹到 EMA 是较好的卖出机会'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 金叉案例
export function generateEmaGoldenCrossCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'sideways', 0)

  // 确保形成金叉：在 55% 处开始上涨
  const crossStart = Math.floor(klineCount * 0.55)
  for (let i = crossStart; i < klineCount; i++) {
    klines[i].close *= 1.012
    klines[i].high = klines[i].close * 1.005
  }

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)
  
  // 提取 EMA 数据
  const ema5 = emaData.map(e => e.ema5)
  const ema20 = emaData.map(e => e.ema20)
  
  // 检测金叉
  const goldenCrossIndices = detectEmaGoldenCross(ema5, ema20)
  const rawIndex = goldenCrossIndices[goldenCrossIndices.length - 1] || 10
  const featureIndex = Math.max(0, rawIndex - sliceOffset)
  
  const features = [{
    index: featureIndex,
    type: EMAFeatureType.GoldenCross,
    description: 'EMA 金叉',
    explanation: {
      phenomenon: 'EMA5 从下向上穿过 EMA20',
      reason: '短期价格上涨速度超过长期价格，市场情绪由空转多',
      tradingSignificance: '买入信号，可考虑进场',
      '检测逻辑': '检测 EMA5 从下向上穿过 EMA20 的交叉点'
    },
    highlightStyle: {
      klineBorderColor: '#FFD700',
      lineColor: '#FFD700'
    }
  }]
  
  return {
    id: 'ema-golden-cross',
    name: 'EMA 金叉',
    nameEn: 'EMA Golden Cross',
    shortDescription: '展示 EMA 金叉的典型形态',
    category: 'basic_signal',
    difficulty: 'beginner',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '金叉的识别方法',
      '金叉的市场含义',
      '金叉的交易策略'
    ],
    teachingTips: [
      '金叉是买入信号，但需要结合其他指标确认',
      '金叉发生在低位更有效',
      '金叉后成交量放大可提高信号可靠性'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 死叉案例
export function generateEmaDeathCrossCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'sideways', 0)

  // 确保形成死叉：在 55% 处开始下跌
  const crossStart = Math.floor(klineCount * 0.55)
  for (let i = crossStart; i < klineCount; i++) {
    klines[i].close *= 0.988
    klines[i].low = klines[i].close * 0.995
  }

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)
  
  // 提取 EMA 数据
  const ema5 = emaData.map(e => e.ema5)
  const ema20 = emaData.map(e => e.ema20)
  
  // 检测死叉
  const deathCrossIndices = detectEmaDeathCross(ema5, ema20)
  const rawIndex = deathCrossIndices[deathCrossIndices.length - 1] || 10
  const featureIndex = rawIndex - sliceOffset
  
  const features = [{
    index: featureIndex,
    type: EMAFeatureType.DeathCross,
    description: 'EMA 死叉',
    explanation: {
      phenomenon: 'EMA5 从上向下穿过 EMA20',
      reason: '短期价格下跌速度超过长期价格，市场情绪由多转空',
      tradingSignificance: '卖出信号，可考虑出场',
      '检测逻辑': '检测 EMA5 从上向下穿过 EMA20 的交叉点'
    },
    highlightStyle: {
      klineBorderColor: '#EF4444',
      lineColor: '#EF4444'
    }
  }]
  
  return {
    id: 'ema-death-cross',
    name: 'EMA 死叉',
    nameEn: 'EMA Death Cross',
    shortDescription: '展示 EMA 死叉的典型形态',
    category: 'basic_signal',
    difficulty: 'beginner',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '死叉的识别方法',
      '死叉的市场含义',
      '死叉的交易策略'
    ],
    teachingTips: [
      '死叉是卖出信号，但需要结合其他指标确认',
      '死叉发生在高位更有效',
      '死叉后成交量放大可提高信号可靠性'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 支撑反弹案例
export function generateEmaSupportBounceCase(): EMATeachingCase {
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

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)
  
  // 提取价格和 EMA20 数据
  const prices = klines.map(k => k.close)
  const ema20 = emaData.map(e => e.ema20)
  
  // 检测支撑点
  const rawSupportIndex = detectEmaSupport(prices, ema20) || 10
  const supportIndex = rawSupportIndex - sliceOffset
  
  const features = [{
    index: supportIndex,
    type: EMAFeatureType.EmaSupport,
    description: 'EMA 支撑反弹',
    explanation: {
      phenomenon: '价格回踩 EMA20 后反弹',
      reason: 'EMA 作为动态支撑，当价格接近 EMA 时，买盘力量增强',
      tradingSignificance: '买入信号，可考虑在支撑位附近进场',
      '检测逻辑': '检测价格回踩 EMA ± 1% 范围后反弹'
    },
    highlightStyle: {
      klineBorderColor: '#10B981',
      lineColor: '#10B981'
    }
  }]
  
  return {
    id: 'ema-support-bounce',
    name: 'EMA 支撑反弹',
    nameEn: 'EMA Support Bounce',
    shortDescription: '展示价格回踩 EMA 后反弹的典型形态',
    category: 'pattern_analysis',
    difficulty: 'intermediate',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      'EMA 作为动态支撑的应用',
      '支撑位反弹的识别方法',
      '支撑位交易的风险控制'
    ],
    teachingTips: [
      'EMA 支撑比 SMA 支撑更及时',
      '可结合成交量确认支撑的有效性',
      '支撑位破位后应及时止损'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 背离案例
export function generateEmaDivergenceCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'up', 0.001)
  
  // 手动调整 K 线，使其价格创新高但 EMA 未创新高
  for (let i = 100; i < 120; i++) {
    klines[i].close = klines[i-1].close * 1.03 // 价格创新高
  }
  
  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)
  
  // 提取价格和 EMA20 数据
  const prices = klines.map(k => k.close)
  const ema20 = emaData.map(e => e.ema20)
  
  const features = [{
    index: 10, // 硬编码在截断后数组范围内，无需调整
    type: EMAFeatureType.EmaDivergence,
    description: 'EMA 背离',
    explanation: {
      phenomenon: '价格创新高，但 EMA20 未创新高',
      reason: '价格上涨动能减弱，短期上涨难以持续',
      tradingSignificance: '卖出信号，可考虑减仓或出场',
      '检测逻辑': '检测价格创新高但 EMA 未创新高的状态'
    },
    highlightStyle: {
      klineBorderColor: '#F59E0B',
      lineColor: '#F59E0B'
    }
  }]
  
  return {
    id: 'ema-divergence',
    name: 'EMA 背离',
    nameEn: 'EMA Divergence',
    shortDescription: '展示价格与 EMA 背离的典型形态',
    category: 'pattern_analysis',
    difficulty: 'advanced',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '背离的识别方法',
      '背离的市场含义',
      '背离的交易策略'
    ],
    teachingTips: [
      '背离需要结合其他指标确认',
      '背离出现后不一定立即反转',
      '可设置止盈止损保护利润'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 生成 EMA 趋势跟踪案例
export function generateEmaTrendFollowingCase(): EMATeachingCase {
  const klineCount = 120
  const klines = generateKlines(100, klineCount, 0.012, 'up', 0.002)

  // 确保形成多头排列：在 40% 处开始持续上涨
  const alignmentStart = Math.floor(klineCount * 0.4)
  for (let i = alignmentStart; i < klineCount; i++) {
    klines[i].close *= 1.008
    klines[i].high = klines[i].close * 1.003
  }

  const emaData = calculateEMAForKlines(klines)
  const sliceOffset = 59
  const alignedKlines = klines.slice(sliceOffset)
  
  const features = [{
    index: 10, // 硬编码在截断后数组范围内，无需调整
    type: EMAFeatureType.BullishAlignment,
    description: 'EMA 多头排列趋势跟踪',
    explanation: {
      phenomenon: 'EMA 多头排列持续，价格沿 EMA5 上行',
      reason: '市场处于强势上升趋势，短期均线提供支撑',
      tradingSignificance: '趋势跟踪买入信号，可持有或加仓',
      '检测逻辑': '检测 EMA 多头排列持续状态'
    },
    highlightStyle: {
      klineBorderColor: '#10B981',
      lineColor: '#10B981'
    }
  }]
  
  return {
    id: 'ema-trend-following',
    name: 'EMA 趋势跟踪',
    nameEn: 'EMA Trend Following',
    shortDescription: '展示使用 EMA 进行趋势跟踪的典型案例',
    category: 'comprehensive',
    difficulty: 'intermediate',
    klineCount: alignedKlines.length,
    featureCount: features.length,
    klines: alignedKlines,
    emaData,
    indicatorData: emaData.slice(sliceOffset),
    features,
    learningPoints: [
      '趋势跟踪的基本原理',
      'EMA 在趋势跟踪中的应用',
      '趋势跟踪的风险控制'
    ],
    teachingTips: [
      '趋势跟踪需要耐心持有',
      '可结合其他指标确认趋势强度',
      '设置移动止损保护利润'
    ],
    dataSource: WATERMARK_TEXT
  }
}

// 教学案例数组
export const TEACHING_CASES: EMATeachingCase[] = [
  generateEmaBullishAlignmentCase(),
  generateEmaBearishAlignmentCase(),
  generateEmaGoldenCrossCase(),
  generateEmaDeathCrossCase(),
  generateEmaSupportBounceCase(),
  generateEmaDivergenceCase(),
  generateEmaTrendFollowingCase(),
]

// 获取案例元数据
export function getCaseMetadata(): EMACaseMeta[] {
  const difficultyColors = {
    beginner: '#86C28A',
    elementary: '#7BA3D4',
    intermediate: '#E8A87C',
    advanced: '#D4857A'
  }
  
  return TEACHING_CASES.map(caseData => ({
    id: caseData.id,
    name: caseData.name,
    nameEn: caseData.nameEn,
    shortDescription: caseData.shortDescription,
    category: caseData.category,
    difficulty: caseData.difficulty,
    klineCount: caseData.klines.length,
    featureCount: caseData.features.length,
    difficultyColor: difficultyColors[caseData.difficulty as keyof typeof difficultyColors] || '#94A3B8'
  }))
}

// 根据 ID 获取案例
export function getCaseById(id: string): EMATeachingCase | undefined {
  return TEACHING_CASES.find(caseData => caseData.id === id)
}
