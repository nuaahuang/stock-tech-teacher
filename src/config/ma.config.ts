/**
 * MA 移动平均线指标配置
 * 用于通用 IndicatorPage 框架
 */

import type { IndicatorConfig } from '@/components/framework/types'

export const maConfig: IndicatorConfig = {
  meta: {
    id: 'ma',
    name: 'MA',
    nameEn: 'Moving Average',
  },

  infoPanel: {
    name: 'MA 指标教学',
    nameEn: 'MA Indicator Teaching',
    definitions: [
      {
        key: 'MA5',
        formula: 'SMA(CLOSE, 5)',
        color: '#94A3B8',
      },
      {
        key: 'MA10',
        formula: 'SMA(CLOSE, 10)',
        color: '#3B82F6',
      },
      {
        key: 'MA20',
        formula: 'SMA(CLOSE, 20)',
        color: '#8B5CF6',
      },
      {
        key: 'MA60',
        formula: 'SMA(CLOSE, 60)',
        color: '#F59E0B',
      },
    ],
    learningPoints: [
      'MA 通过计算一定周期内的收盘价平均值来平滑价格波动',
      '短期均线敏感度高，长期均线稳定性好',
      '多头排列与空头排列是判断趋势的重要依据',
      '金叉死叉是常用的买卖信号',
    ],
    teachingTips: [
      '不同周期的均线组合适用于不同的交易风格',
      '均线支撑阻力是重要的交易参考点',
      '顺势交易比逆势交易更安全',
    ],
    paramLabels: {
      ma5: 'MA5',
      ma10: 'MA10',
      ma20: 'MA20',
      ma60: 'MA60',
    },
  },

  defaultParams: {
    ma5: 5,
    ma10: 10,
    ma20: 20,
    ma60: 60,
  },

  defaultVisibility: {
    ma5: true,
    ma10: true,
    ma20: true,
    ma60: true,
    priceLabel: true,
  },

  featureTypes: [
    { type: 'ma_golden_cross', label: '金叉', color: '#FFD700', priority: 'high' },
    { type: 'ma_death_cross', label: '死叉', color: '#EF4444', priority: 'high' },
    { type: 'bullish_alignment', label: '多头排列', color: '#10B981', priority: 'high' },
    { type: 'bearish_alignment', label: '空头排列', color: '#EF4444', priority: 'high' },
    { type: 'ma_support', label: '均线支撑', color: '#10B981', priority: 'medium' },
    { type: 'ma_resistance', label: '均线阻力', color: '#EF4444', priority: 'medium' },
    { type: 'ma_convergence', label: '均线收敛', color: '#F59E0B', priority: 'medium' },
    { type: 'ma_divergence', label: '均线发散', color: '#3B82F6', priority: 'medium' },
    { type: 'granville_buy_1', label: '葛兰碧买入1', color: '#10B981', priority: 'high' },
    { type: 'granville_buy_2', label: '葛兰碧买入2', color: '#10B981', priority: 'medium' },
    { type: 'granville_buy_3', label: '葛兰碧买入3', color: '#10B981', priority: 'medium' },
    { type: 'granville_buy_4', label: '葛兰碧买入4', color: '#10B981', priority: 'low' },
    { type: 'granville_sell_1', label: '葛兰碧卖出1', color: '#EF4444', priority: 'high' },
    { type: 'granville_sell_2', label: '葛兰碧卖出2', color: '#EF4444', priority: 'medium' },
    { type: 'granville_sell_3', label: '葛兰碧卖出3', color: '#EF4444', priority: 'medium' },
    { type: 'granville_sell_4', label: '葛兰碧卖出4', color: '#EF4444', priority: 'low' },
  ],

  categories: [
    { id: 'basic_signal', label: '基础信号' },
    { id: 'pattern_analysis', label: '形态分析' },
    { id: 'comprehensive', label: '综合应用' },
  ],

  difficulties: [
    { value: 'beginner', label: '入门', color: '#86C28A' },
    { value: 'elementary', label: '初级', color: '#7BA3D4' },
    { value: 'advanced', label: '高级', color: '#D4857A' },
  ],
}
