/**
 * 指标页面通用类型定义
 * 遵循分析工坊 v2.0 设计规范
 */

// ============================================
// 基础数据类型
// ============================================

/** K线数据 */
export interface Kline {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

/** 指标数据基类 */
export interface IndicatorData {
  time: string
  [key: string]: string | number
}

// ============================================
// 指标配置
// ============================================

/** 指标元信息 */
export interface IndicatorMeta {
  id: string
  name: string
  nameEn: string
}

/** 指标定义（InfoPanel 显示用） */
export interface IndicatorDefinition {
  key: string
  label?: string
  formula: string
  color?: string
}

/** 参数定义 */
export interface ParameterDefinition {
  key: string
  label: string
  defaultValue: number
  min?: number
  max?: number
  step?: number
}

/** 可见性配置 */
export interface VisibilityConfig {
  [key: string]: boolean
}

// ============================================
// 案例系统
// ============================================

/** 案例难度等级 */
export type CaseDifficulty = 'beginner' | 'elementary' | 'intermediate' | 'advanced'

/** 案例分类 */
export interface CaseCategory {
  id: string
  label: string
}

/** 特征点类型 */
export interface FeatureTypeDefinition {
  type: string
  label: string
  color: string
  priority: 'high' | 'medium' | 'low'
}

/** 案例元数据（列表显示用） */
export interface CaseMeta {
  id: string
  name: string
  nameEn: string
  shortDescription: string
  category: string
  difficulty: CaseDifficulty
  klineCount: number
  featureCount: number
}

/** 特征点 */
export interface Feature {
  id: string
  type: string
  index: number
  time: string
  priority: 'high' | 'medium' | 'low'
  description: string
  explanation: FeatureExplanation
  autoPause: boolean
  pauseDuration?: number
}

/** 特征点详细说明 */
export interface FeatureExplanation {
  phenomenon: string
  reason: string
  tradingSignificance: string
  notes?: string
}

/** 完整案例数据 */
export interface TeachingCase extends CaseMeta {
  klines: Kline[]
  indicatorData: IndicatorData[]
  features: Feature[]
  learningPoints: string[]
  teachingTips: string[]
  tradingAdvice?: string
  dataSource: string
}

// ============================================
// InfoPanel 配置
// ============================================

export interface InfoPanelConfig {
  /** 指标名称 */
  name: string
  /** 指标英文名称 */
  nameEn?: string
  /** 指标定义 */
  definitions: IndicatorDefinition[]
  /** 学习要点 */
  learningPoints: string[]
  /** 教学提示 */
  teachingTips?: string[]
  /** 参数标签映射 */
  paramLabels?: Record<string, string>
}

// ============================================
// 完整指标配置
// ============================================

export interface IndicatorConfig {
  meta: IndicatorMeta
  infoPanel: InfoPanelConfig
  defaultParams: Record<string, number>
  defaultVisibility: VisibilityConfig
  featureTypes: FeatureTypeDefinition[]
  categories: CaseCategory[]
  difficulties: { value: CaseDifficulty; label: string; color: string }[]
}

// ============================================
// 难度标签映射
// ============================================

export const DIFFICULTY_LABELS: Record<CaseDifficulty, string> = {
  beginner: '入门',
  elementary: '初级',
  intermediate: '中级',
  advanced: '高级',
}

export const DIFFICULTY_COLORS: Record<CaseDifficulty, string> = {
  beginner: '#86C28A',
  elementary: '#7BA3D4',
  intermediate: '#E8A87C',
  advanced: '#D4857A',
}

// ============================================
// Store 状态接口
// ============================================

export interface IndicatorState {
  indicatorId: string | null
  currentCaseId: string | null
  params: Record<string, number>
  visibility: Record<string, boolean>
  isLoading: boolean
  error: string | null
}

export interface IndicatorGetters {
  hasData: boolean
  currentCase: TeachingCase | null
  chartData: { klines: Kline[]; indicatorData: IndicatorData[] }
  features: Feature[]
}

export interface IndicatorActions {
  initialize: (config: IndicatorConfig, initialCaseId?: string) => Promise<void>
  loadCase: (caseId: string) => Promise<void>
  loadFirstCase: () => Promise<void>
  updateParams: (params: Partial<Record<string, number>>) => void
  updateVisibility: (visibility: Partial<Record<string, boolean>>) => void
  clearError: () => void
}
