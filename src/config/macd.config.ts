/**
 * MACD 指标配置
 * 用于通用 IndicatorPage 框架
 */

import type { IndicatorConfig } from '@/components/framework/types'
import { CaseCategory, Difficulty } from '@/core/macd/types'

export const macdConfig: IndicatorConfig = {
  meta: {
    id: 'macd',
    name: 'MACD',
    nameEn: 'Moving Average Convergence Divergence',
  },

  infoPanel: {
    name: 'MACD 指标教学',
    nameEn: 'MACD Indicator Teaching',
    definitions: [
      {
        key: 'DIF',
        formula: 'EMA(12) - EMA(26)',
        color: '#2962FF',
      },
      {
        key: 'DEA',
        formula: 'EMA(DIF, 9)',
        color: '#FF6D00',
      },
      {
        key: 'MACD',
        formula: '(DIF - DEA) × 2',
        color: '#2E7D32',
      },
    ],
    learningPoints: [
      'DIF 与 DEA 的交叉是重要的买卖信号',
      'MACD 柱状图反映多空力量对比',
      '顶背离和底背离是重要的反转信号',
    ],
    teachingTips: [
      '金叉在零轴上方时信号更强',
      '注意观察柱体的收缩和放大',
    ],
    paramLabels: {
      fastPeriod: 'FAST',
      slowPeriod: 'SLOW',
      signalPeriod: 'SIGNAL',
    },
  },

  defaultParams: {
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
  },

  defaultVisibility: {
    dif: true,
    dea: true,
    histogram: true,
    zeroAxis: true,
    priceLabel: true,
  },

  featureTypes: [
    { type: 'golden_cross', label: '金叉', color: '#FFD700', priority: 'high' },
    { type: 'death_cross', label: '死叉', color: '#EF4444', priority: 'high' },
    { type: 'top_divergence', label: '顶背离', color: '#EF4444', priority: 'high' },
    { type: 'bottom_divergence', label: '底背离', color: '#10B981', priority: 'high' },
    { type: 'zero_axis_support', label: '零轴支撑', color: '#10B981', priority: 'medium' },
    { type: 'zero_axis_resistance', label: '零轴压制', color: '#EF4444', priority: 'medium' },
    { type: 'histogram_contraction', label: '柱体收缩', color: '#F59E0B', priority: 'medium' },
    { type: 'histogram_expansion', label: '柱体放大', color: '#F59E0B', priority: 'medium' },
  ],

  categories: [
    { id: 'basic_signal', label: '基础信号' },
    { id: 'divergence_analysis', label: '背离分析' },
    { id: 'pattern_analysis', label: '形态分析' },
  ],

  difficulties: [
    { value: 'beginner', label: '入门', color: '#86C28A' },
    { value: 'elementary', label: '初级', color: '#7BA3D4' },
    { value: 'intermediate', label: '中级', color: '#E8A87C' },
    { value: 'advanced', label: '高级', color: '#D4857A' },
  ],
}
