/**
 * indicators 模块类型定义
 * 重新导出 core/macd/types 中的类型
 */

// 类型导出
export type {
  Kline,
  MACDIndicator,
  MACDParams,
  Feature,
  FeatureExplanation,
} from '../macd/types'

// 值导出（枚举和常量）
export {
  DEFAULT_MACD_PARAMS,
  FeatureType,
  FeaturePriority,
} from '../macd/types'
