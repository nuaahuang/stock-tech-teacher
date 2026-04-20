/**
 * 指标数据生成器统一接口
 * 各指标必须实现此接口
 */

import type { CaseMeta, TeachingCase, Kline, IndicatorData } from '@/components/framework/types'

// 静态导入各指标的数据生成器
import * as macdGenerator from '@/core/macd/dataGenerator'
import * as maGenerator from '@/core/ma/dataGenerator'
import * as emaGenerator from '@/core/ema/dataGenerator'

/**
 * 获取案例元数据列表（统一入口）
 */
export function getCaseMetadata(indicatorId: string): CaseMeta[] {
  switch (indicatorId) {
    case 'macd':
      return macdGenerator.getCaseMetadata()
    case 'ma':
      return maGenerator.getCaseMetadata()
    case 'ema':
      return emaGenerator.getCaseMetadata()
    default:
      console.warn(`未找到指标 ${indicatorId} 的数据生成器`)
      return []
  }
}

/**
 * 获取案例数据（统一入口）
 */
export function getCaseById(indicatorId: string, caseId: string): TeachingCase | null {
  switch (indicatorId) {
    case 'macd': {
      const caseData = macdGenerator.getCaseById(caseId)
      if (caseData) {
        // 适配：将 macdData 转换为 indicatorData，添加 klineCount 和 featureCount
        return {
          ...caseData,
          klineCount: caseData.klines.length,
          featureCount: caseData.features.length,
          indicatorData: (caseData as any).macdData as IndicatorData[],
        } as TeachingCase
      }
      return null
    }
    case 'ma': {
      const caseData = maGenerator.getCaseById(caseId)
      if (caseData) {
        // MA 案例已使用 indicatorData，直接使用
        return {
          ...caseData,
          klineCount: caseData.klines.length,
          featureCount: caseData.features.length,
        } as TeachingCase
      }
      return null
    }
    case 'ema': {
      const caseData = emaGenerator.getCaseById(caseId)
      if (caseData) {
        return {
          ...caseData,
          klineCount: caseData.klines.length,
          featureCount: caseData.features.length,
          indicatorData: (caseData as any).emaData as IndicatorData[],
        } as TeachingCase
      }
      return null
    }
    default:
      console.warn(`未找到指标 ${indicatorId} 的数据生成器`)
      return null
  }
}


