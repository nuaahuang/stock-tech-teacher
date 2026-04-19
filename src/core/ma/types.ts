/**
 * MA 移动平均线指标类型定义
 * 遵循分析工坊设计规范
 */

import type { Kline, TeachingCase, Feature } from '@/components/framework/types'

// ============================================
// 特征类型枚举
// ============================================

export enum MAFeatureType {
  // 基础特征
  GoldenCross = 'ma_golden_cross',
  DeathCross = 'ma_death_cross',
  BullishAlignment = 'bullish_alignment',
  BearishAlignment = 'bearish_alignment',

  // 进阶特征
  MaSupport = 'ma_support',
  MaResistance = 'ma_resistance',
  MaConvergence = 'ma_convergence',
  MaDivergence = 'ma_divergence',
  MaEntanglement = 'ma_entanglement',

  // 葛兰碧法则 - 买入
  GranvilleBuy1 = 'granville_buy_1',
  GranvilleBuy2 = 'granville_buy_2',
  GranvilleBuy3 = 'granville_buy_3',
  GranvilleBuy4 = 'granville_buy_4',

  // 葛兰碧法则 - 卖出
  GranvilleSell1 = 'granville_sell_1',
  GranvilleSell2 = 'granville_sell_2',
  GranvilleSell3 = 'granville_sell_3',
  GranvilleSell4 = 'granville_sell_4',
}

// ============================================
// 特征优先级
// ============================================

export enum FeaturePriority {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

// ============================================
// 案例分类
// ============================================

export enum CaseCategory {
  BasicSignal = 'basic_signal',
  PatternAnalysis = 'pattern_analysis',
  Comprehensive = 'comprehensive',
}

// ============================================
// 案例难度
// ============================================

export enum Difficulty {
  Beginner = 'beginner',
  Elementary = 'elementary',
  Intermediate = 'intermediate',
  Advanced = 'advanced',
}

// ============================================
// MA 指标数据
// ============================================

export interface MAIndicator {
  time: string
  ma5: number
  ma10: number
  ma20: number
  ma60: number
  [key: string]: string | number
}

// ============================================
// MA 参数
// ============================================

export interface MAParams {
  ma5: number
  ma10: number
  ma20: number
  ma60: number
}

export const DEFAULT_MA_PARAMS: MAParams = {
  ma5: 5,
  ma10: 10,
  ma20: 20,
  ma60: 60,
}

// ============================================
// 水印
// ============================================

export const WATERMARK_TEXT = 'Stock Tech Teacher - 仅供教学使用'

// ============================================
// 特征高亮样式
// ============================================

export interface HighlightStyle {
  klineBorderColor: string
  lineColor: string
  glowColor: string
}

export const FEATURE_HIGHLIGHT_COLORS: Record<string, HighlightStyle> = {
  [MAFeatureType.GoldenCross]: {
    klineBorderColor: '#FFD700',
    lineColor: '#FFD700',
    glowColor: 'rgba(255, 215, 0, 0.5)',
  },
  [MAFeatureType.DeathCross]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.BullishAlignment]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.BearishAlignment]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.MaSupport]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.MaResistance]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.MaConvergence]: {
    klineBorderColor: '#F59E0B',
    lineColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
  [MAFeatureType.MaDivergence]: {
    klineBorderColor: '#3B82F6',
    lineColor: '#3B82F6',
    glowColor: 'rgba(59, 130, 246, 0.5)',
  },
  [MAFeatureType.MaEntanglement]: {
    klineBorderColor: '#94A3B8',
    lineColor: '#94A3B8',
    glowColor: 'rgba(148, 163, 184, 0.5)',
  },
  [MAFeatureType.GranvilleBuy1]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.GranvilleBuy2]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.GranvilleBuy3]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.GranvilleBuy4]: {
    klineBorderColor: '#10B981',
    lineColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  [MAFeatureType.GranvilleSell1]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.GranvilleSell2]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.GranvilleSell3]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  [MAFeatureType.GranvilleSell4]: {
    klineBorderColor: '#EF4444',
    lineColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
}

// ============================================
// 重新导出 TeachingCase 类型（添加 MA 特定字段）
// ============================================

export interface MATeachingCase extends TeachingCase {
  maData: MAIndicator[]
}

// ============================================
// MA 案例元数据（使用框架通用类型 CaseMeta）
// ============================================

// 注意：MATeachingCaseMeta 使用框架的 CaseMeta 类型
// 参见 @/components/framework/types
