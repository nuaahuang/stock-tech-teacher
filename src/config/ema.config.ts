// EMA 指标配置

import { EMAFeatureType } from '@/core/ema/types'

export const emaConfig = {
  meta: {
    id: 'ema',
    name: 'EMA',
    nameEn: 'Exponential Moving Average',
  },
  
  infoPanel: {
    name: 'EMA 指标教学',
    definitions: [
      { key: 'EMA5', formula: 'EMA(CLOSE, 5)', color: '#10B981' },
      { key: 'EMA10', formula: 'EMA(CLOSE, 10)', color: '#3B82F6' },
      { key: 'EMA20', formula: 'EMA(CLOSE, 20)', color: '#8B5CF6' },
      { key: 'EMA60', formula: 'EMA(CLOSE, 60)', color: '#F59E0B' },
    ],
    learningPoints: [
      'EMA 的计算原理（指数加权平均）',
      '不同周期 EMA 的特性',
      'EMA 多头排列与空头排列的识别',
      'EMA 金叉死叉的交易逻辑',
      'EMA 作为动态支撑阻力的应用',
      'EMA 背离的识别与交易策略',
      'EMA 趋势跟踪策略',
    ],
    teachingTips: [
      'EMA 对价格变化的敏感性高于 SMA',
      'EMA 金叉比 SMA 金叉更及时',
      'EMA 作为动态支撑阻力效果更好',
      '背离需要结合其他指标确认',
      '趋势跟踪策略需要严格的止盈止损',
    ],
  },
  
  defaultParams: { ema5: 5, ema10: 10, ema20: 20, ema60: 60 },
  defaultVisibility: { ema5: true, ema10: true, ema20: true, ema60: true },
  
  featureTypes: [
    { type: EMAFeatureType.GoldenCross, label: '金叉', color: '#FFD700', priority: 'high' as const },
    { type: EMAFeatureType.DeathCross, label: '死叉', color: '#EF4444', priority: 'high' as const },
    { type: EMAFeatureType.BullishAlignment, label: '多头排列', color: '#10B981', priority: 'high' as const },
    { type: EMAFeatureType.BearishAlignment, label: '空头排列', color: '#EF4444', priority: 'high' as const },
    { type: EMAFeatureType.EmaSupport, label: 'EMA 支撑', color: '#10B981', priority: 'medium' as const },
    { type: EMAFeatureType.EmaResistance, label: 'EMA 阻力', color: '#EF4444', priority: 'medium' as const },
    { type: EMAFeatureType.EmaDivergence, label: 'EMA 背离', color: '#F59E0B', priority: 'medium' as const },
    { type: EMAFeatureType.EmaConvergence, label: 'EMA 收敛', color: '#8B5CF6', priority: 'medium' as const },
    { type: EMAFeatureType.EmaExpansion, label: 'EMA 发散', color: '#3B82F6', priority: 'medium' as const },
    { type: EMAFeatureType.PriceCrossEma, label: '价格穿越 EMA', color: '#94A3B8', priority: 'low' as const },
    { type: EMAFeatureType.EmaSlopeChange, label: 'EMA 斜率变化', color: '#F59E0B', priority: 'low' as const },
  ],
  
  categories: [
    { id: 'basic_signal', label: '基础信号' },
    { id: 'pattern_analysis', label: '形态分析' },
    { id: 'comprehensive', label: '综合应用' },
  ],
  
  difficulties: [
    { value: 'beginner' as const, label: '入门', color: '#86C28A' },
    { value: 'elementary' as const, label: '初级', color: '#7BA3D4' },
    { value: 'intermediate' as const, label: '中级', color: '#E8A87C' },
    { value: 'advanced' as const, label: '高级', color: '#D4857A' },
  ],
}
