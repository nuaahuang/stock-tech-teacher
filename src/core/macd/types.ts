/**
 * MACD 教学模块核心类型定义
 * 遵循宪法 v1.0 所有要求
 */

import type { CandlestickData } from '../charts/types'

// ============================================
// 基础数据类型
// ============================================

/** K线数据（含成交量） */
export interface Kline extends CandlestickData {
  volume: number
}

/** MACD 指标数据 */
export interface MACDIndicator {
  time: string
  /** DIF 线值（快线） */
  dif: number
  /** DEA 线值（慢线/信号线） */
  dea: number
  /** MACD 柱状值（DIF - DEA） */
  macd: number
}

// ============================================
// MACD 参数配置
// ============================================

/** MACD 参数配置 */
export interface MACDParams {
  /** 快速EMA周期，默认12 */
  fastPeriod: number
  /** 慢速EMA周期，默认26 */
  slowPeriod: number
  /** DEA信号线周期，默认9 */
  signalPeriod: number
}

/** MACD 参数默认值 */
export const DEFAULT_MACD_PARAMS: MACDParams = {
  fastPeriod: 12,
  slowPeriod: 26,
  signalPeriod: 9,
}

// ============================================
// 特征点系统
// ============================================

/** 特征点类型枚举 */
export enum FeatureType {
  /** 金叉 - DIF从下往上穿过DEA */
  GoldenCross = 'golden_cross',
  /** 死叉 - DIF从上往下穿过DEA */
  DeathCross = 'death_cross',
  /** 顶背离 - 价格创新高但MACD未创新高 */
  TopDivergence = 'top_divergence',
  /** 底背离 - 价格创新低但MACD未创新低 */
  BottomDivergence = 'bottom_divergence',
  /** 零轴支撑 - MACD在零轴附近获得支撑 */
  ZeroAxisSupport = 'zero_axis_support',
  /** 零轴压制 - MACD在零轴附近遇到压制 */
  ZeroAxisResistance = 'zero_axis_resistance',
  /** 柱体收缩 - MACD柱开始收缩 */
  HistogramContraction = 'histogram_contraction',
  /** 柱体放大 - MACD柱开始放大 */
  HistogramExpansion = 'histogram_expansion',
  /** 0轴上方柱体放大 - 多头市场中上涨动能增强 */
  HistogramExpansionAboveZero = 'histogram_expansion_above_zero',
  /** 0轴上方柱体收缩 - 多头市场中上涨动能衰减 */
  HistogramContractionAboveZero = 'histogram_contraction_above_zero',
  /** 0轴下方柱体放大 - 空头市场中下跌动能增强 */
  HistogramExpansionBelowZero = 'histogram_expansion_below_zero',
  /** 0轴下方柱体收缩 - 空头市场中下跌动能减弱（可能反弹） */
  HistogramContractionBelowZero = 'histogram_contraction_below_zero',
  /** 二次金叉 - 第二次金叉 */
  DoubleGoldenCross = 'double_golden_cross',
  /** 失败金叉 - 金叉后很快死叉 */
  FailedGoldenCross = 'failed_golden_cross',
}

/** 特征点优先级 */
export enum FeaturePriority {
  /** 高优先级 - 必须关注的关键信号 */
  High = 'high',
  /** 中优先级 - 重要但非必须 */
  Medium = 'medium',
  /** 低优先级 - 辅助参考 */
  Low = 'low',
}

/** 特征点定义 */
export interface Feature {
  /** 特征点唯一标识 */
  id: string
  /** 特征点类型 */
  type: FeatureType
  /** 特征点出现的时间（K线索引） */
  index: number
  /** 特征点出现的时间戳 */
  time: string
  /** 特征点优先级 */
  priority: FeaturePriority
  /** 特征点描述（中文） */
  description: string
  /** 特征点详细说明 */
  explanation: FeatureExplanation
  /** 是否需要自动暂停 */
  autoPause: boolean
  /** 自动暂停时长（毫秒），默认500ms */
  pauseDuration?: number
}

/** 特征点详细说明 */
export interface FeatureExplanation {
  /** 现象描述 */
  phenomenon: string
  /** 形成原因 */
  reason: string
  /** 交易意义 */
  tradingSignificance: string
  /** 注意事项 */
  注意事项?: string
  /** 检测逻辑 */
  检测逻辑?: string
}

/** 高亮样式配置 */
export interface HighlightStyle {
  /** K线边框颜色 */
  klineBorderColor?: string
  /** 垂直线颜色 */
  lineColor?: string
  /** 发光效果 */
  glowColor?: string
}

/** 默认高亮样式 */
export const DEFAULT_HIGHLIGHT_STYLE: HighlightStyle = {
  klineBorderColor: '#FFD700',
  lineColor: '#FFD700',
  glowColor: 'rgba(255, 215, 0, 0.5)',
}

/** 特征点类型对应的默认高亮颜色 */
export const FEATURE_HIGHLIGHT_COLORS: Record<FeatureType, HighlightStyle> = {
  [FeatureType.GoldenCross]: {
    klineBorderColor: '#FFD700',
    lineColor: '#FFD700',
    glowColor: 'rgba(255, 215, 0, 0.5)',
  },
  [FeatureType.DeathCross]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [FeatureType.TopDivergence]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [FeatureType.BottomDivergence]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [FeatureType.ZeroAxisSupport]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [FeatureType.ZeroAxisResistance]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [FeatureType.HistogramContraction]: {
    klineBorderColor: '#F59E0B',
    lineColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
  [FeatureType.HistogramExpansion]: {
    klineBorderColor: '#F59E0B',
    lineColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
  [FeatureType.HistogramExpansionAboveZero]: {
    klineBorderColor: '#4CAF50',
    lineColor: '#4CAF50',
    glowColor: 'rgba(76, 175, 80, 0.5)',
  },
  [FeatureType.HistogramContractionAboveZero]: {
    klineBorderColor: '#FF9800',
    lineColor: '#FF9800',
    glowColor: 'rgba(255, 152, 0, 0.5)',
  },
  [FeatureType.HistogramExpansionBelowZero]: {
    klineBorderColor: '#F44336',
    lineColor: '#F44336',
    glowColor: 'rgba(244, 67, 54, 0.5)',
  },
  [FeatureType.HistogramContractionBelowZero]: {
    klineBorderColor: '#2196F3',
    lineColor: '#2196F3',
    glowColor: 'rgba(33, 150, 243, 0.5)',
  },
  [FeatureType.DoubleGoldenCross]: {
    klineBorderColor: '#FFD700',
    lineColor: '#FFD700',
    glowColor: 'rgba(255, 215, 0, 0.5)',
  },
  [FeatureType.FailedGoldenCross]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
}

// ============================================
// 教学案例系统
// ============================================

/** 教学案例难度等级 */
export enum Difficulty {
  /** 入门级 - 基础概念理解 */
  Beginner = 'beginner',
  /** 初级 - 简单信号识别 */
  Elementary = 'elementary',
  /** 中级 - 组合信号分析 */
  Intermediate = 'intermediate',
  /** 高级 - 复杂形态识别 */
  Advanced = 'advanced',
}

/** 教学案例分类 */
export enum CaseCategory {
  /** 基础信号 - 金叉死叉等基础信号 */
  BasicSignal = 'basic_signal',
  /** 背离分析 - 顶背离底背离 */
  DivergenceAnalysis = 'divergence_analysis',
  /** 形态分析 - 零轴、柱体等形态 */
  PatternAnalysis = 'pattern_analysis',
}

/** 教学案例包 */
export interface TeachingCase {
  /** 案例唯一标识 */
  id: string
  /** 案例名称 */
  name: string
  /** 案例英文名称 */
  nameEn: string
  /** 案例简短描述 */
  shortDescription: string
  /** 案例完整描述 */
  description: string
  /** 案例分类 */
  category: CaseCategory
  /** 难度等级 */
  difficulty: Difficulty
  /** K线数据 */
  klines: Kline[]
  /** MACD指标数据 */
  macdData: MACDIndicator[]
  /** 特征点列表 */
  features: Feature[]
  /** 学习要点 */
  learningPoints: string[]
  /** 教学提示 */
  teachingTips: string[]
  /** 交易建议（谨慎） */
  tradingAdvice?: string
  /** 数据来源说明 */
  dataSource: string
  /** 创建时间 */
  createdAt: string
  /** 版本号 */
  version: string
}

/** 教学案例元数据（用于案例库列表） */
export interface TeachingCaseMeta {
  id: string
  name: string
  nameEn: string
  shortDescription: string
  category: CaseCategory
  difficulty: Difficulty
  klineCount: number
  featureCount: number
}

// ============================================
// 子指标可见性
// ============================================

/** 子指标类型 */
export type SubIndicatorType = 'dif' | 'dea' | 'histogram' | 'zeroAxis' | 'priceLabel'

/** 子指标可见性配置 */
export interface SubIndicatorVisibility {
  dif: boolean
  dea: boolean
  histogram: boolean
  zeroAxis: boolean
  priceLabel: boolean
}

/** 子指标默认值 */
export const DEFAULT_SUB_INDICATOR_VISIBILITY: SubIndicatorVisibility = {
  dif: true,
  dea: true,
  histogram: true,
  zeroAxis: true,
  priceLabel: true,
}

// ============================================
// 动画播放系统
// ============================================

/** 播放速度选项 */
export type PlaybackSpeed = 0.5 | 1 | 2 | 5

/** 播放状态 */
export interface PlaybackState {
  /** 是否正在播放 */
  isPlaying: boolean
  /** 当前播放到的K线索引 */
  currentIndex: number
  /** 播放速度 */
  speed: PlaybackSpeed
  /** 是否循环播放 */
  isLooping: boolean
  /** 总K线数 */
  totalBars: number
}

/** 播放进度 */
export interface PlaybackProgress {
  /** 当前索引 */
  current: number
  /** 进度百分比 (0-100) */
  percentage: number
  /** 是否到达关键点 */
  atKeyFeature: boolean
  /** 当前特征点（如果有） */
  currentFeature?: Feature
}

// ============================================
// 图表配置
// ============================================

/** MACD 图表主题 */
export type MACDChartTheme = 'dark' | 'light'

/** MACD 图表颜色配置 */
export interface MACDChartColors {
  /** DIF 线颜色 */
  difColor: string
  /** DEA 线颜色 */
  deaColor: string
  /** MACD柱零轴上方颜色 */
  histogramUpColor: string
  /** MACD柱零轴下方颜色 */
  histogramDownColor: string
  /** K线上涨颜色（收盘>开盘） */
  klineUpColor: string
  /** K线下跌颜色（收盘<开盘） */
  klineDownColor: string
  /** 零轴线颜色 */
  zeroAxisColor: string
  /** 价格线颜色 */
  priceColor: string
  /** 背景色 */
  backgroundColor: string
  /** 文字色 */
  textColor: string
  /** 水印颜色 */
  watermarkColor: string
}

/** 分析工坊亮色主题颜色配置（统一使用亮色） */
export const DARK_THEME_COLORS: MACDChartColors = {
  difColor: '#2962FF',
  deaColor: '#FF6D00',
  histogramUpColor: '#ef5350',    // 红色（零轴上方）
  histogramDownColor: '#26a69a',  // 绿色（零轴下方）
  klineUpColor: '#ef5350',         // 红色（K线上涨）
  klineDownColor: '#26a69a',      // 绿色（K线下跌）
  zeroAxisColor: '#C3C5D8',
  priceColor: '#2962FF',
  backgroundColor: '#FFFFFF',
  textColor: '#44474E',
  watermarkColor: 'rgba(0, 0, 0, 0.08)',
}

/** 亮色主题颜色配置（分析工坊 v2.0） */
export const LIGHT_THEME_COLORS: MACDChartColors = {
  difColor: '#2962FF',
  deaColor: '#FF6D00',
  histogramUpColor: '#ef5350',    // 红色（零轴上方）
  histogramDownColor: '#26a69a',  // 绿色（零轴下方）
  klineUpColor: '#ef5350',         // 红色（K线上涨）
  klineDownColor: '#26a69a',      // 绿色（K线下跌）
  zeroAxisColor: '#C3C5D8',
  priceColor: '#2962FF',
  backgroundColor: '#FFFFFF',
  textColor: '#44474E',
  watermarkColor: 'rgba(0, 0, 0, 0.08)',
}

// ============================================
// 响应式布局
// ============================================

/** 响应式断点 */
export enum ResponsiveBreakpoint {
  Mobile = 768,
  Tablet = 1200,
}

/** 布局配置 */
export interface LayoutConfig {
  /** 是否移动端 */
  isMobile: boolean
  /** 是否平板端 */
  isTablet: boolean
  /** 是否桌面端 */
  isDesktop: boolean
  /** 左侧面板宽度占比 */
  leftPanelWidthPercent: number
  /** 右侧面板宽度占比 */
  rightPanelWidthPercent: number
}

// ============================================
// 水印配置
// ============================================

/** 水印文本 */
export const WATERMARK_TEXT = '模拟数据，仅供教学使用'

/** 水印配置 */
export interface WatermarkConfig {
  /** 水印文本 */
  text: string
  /** 是否可见 */
  visible: boolean
  /** 位置 */
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
}

// ============================================
// 错误处理
// ============================================

/** 加载状态 */
export interface LoadingState {
  isLoading: boolean
  error: string | null
  retryCount: number
}

/** 错误类型 */
export enum ErrorType {
  NetworkError = 'network_error',
  DataParseError = 'data_parse_error',
  ChartRenderError = 'chart_render_error',
  CalculationError = 'calculation_error',
}

/** 自定义错误 */
export class MACDError extends Error {
  constructor(
    message: string,
    public type: ErrorType,
    public recoverable: boolean = false
  ) {
    super(message)
    this.name = 'MACDError'
  }
}
