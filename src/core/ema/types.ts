// EMA 指标类型定义

// EMA 特征类型枚举
export enum EMAFeatureType {
  // 基础特征
  GoldenCross = 'ema_golden_cross',
  DeathCross = 'ema_death_cross',
  BullishAlignment = 'ema_bullish_alignment',
  BearishAlignment = 'ema_bearish_alignment',
  
  // 进阶特征
  EmaSupport = 'ema_support',
  EmaResistance = 'ema_resistance',
  EmaDivergence = 'ema_divergence',
  EmaConvergence = 'ema_convergence',
  EmaExpansion = 'ema_expansion',
  
  // 高级特征
  PriceCrossEma = 'price_cross_ema',
  EmaSlopeChange = 'ema_slope_change',
}

// EMA 参数
export const DEFAULT_EMA_PARAMS = {
  ema5: 5,
  ema10: 10,
  ema20: 20,
  ema60: 60,
}

// 水印
export const WATERMARK_TEXT = 'Stock Tech Teacher - 仅供教学使用'

// EMA 指标数据类型
export interface EMAIndicator {
  time: string
  ema5: number
  ema10: number
  ema20: number
  ema60: number
}

// EMA 特征点类型
export interface EMAFeaturePoint {
  index: number
  type: EMAFeatureType
  description: string
  explanation: {
    phenomenon: string
    reason: string
    tradingSignificance: string
    notes?: string
    '检测逻辑'?: string
  }
  highlightStyle?: {
    klineBorderColor?: string
    lineColor?: string
  }
}

// EMA 教学案例类型
export interface EMATeachingCase {
  id: string
  name: string
  nameEn: string
  shortDescription: string
  category: string
  difficulty: 'beginner' | 'elementary' | 'intermediate' | 'advanced'
  klineCount: number
  featureCount: number
  klines: any[]
  emaData: EMAIndicator[]
  indicatorData: any[]
  features: any[]
  learningPoints: string[]
  teachingTips: string[]
  dataSource: string
}

// 案例元数据类型
export interface EMACaseMeta {
  id: string
  name: string
  nameEn: string
  shortDescription: string
  category: string
  difficulty: 'beginner' | 'elementary' | 'intermediate' | 'advanced'
  klineCount: number
  featureCount: number
  difficultyColor: string
}
