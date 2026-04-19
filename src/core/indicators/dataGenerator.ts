/**
 * 指标数据生成器统一接口
 * 各指标必须实现此接口
 */

import type { CaseMeta, TeachingCase, Kline, IndicatorData } from '@/components/framework/types'

/**
 * 获取案例元数据列表（统一入口）
 */
export async function getCaseMetadata(indicatorId: string): Promise<CaseMeta[]> {
  switch (indicatorId) {
    case 'macd': {
      const { getCaseMetadata: getMacdMetadata } = await import(`@/core/${indicatorId}/dataGenerator`)
      return getMacdMetadata()
    }
    case 'ma': {
      const { getCaseMetadata: getMaMetadata } = await import(`@/core/${indicatorId}/dataGenerator`)
      return getMaMetadata()
    }
    default:
      console.warn(`未找到指标 ${indicatorId} 的数据生成器`)
      return []
  }
}

/**
 * 获取案例数据（统一入口）
 */
export async function getCaseById(indicatorId: string, caseId: string): Promise<TeachingCase | null> {
  switch (indicatorId) {
    case 'macd': {
      const { getCaseById: getMacdCase } = await import(`@/core/${indicatorId}/dataGenerator`)
      const caseData = getMacdCase(caseId)
      if (caseData) {
        // 适配：将 macdData 转换为 indicatorData
        return {
          ...caseData,
          indicatorData: (caseData as any).macdData as IndicatorData[],
        }
      }
      return null
    }
    case 'ma': {
      const { getCaseById: getMaCase } = await import(`@/core/${indicatorId}/dataGenerator`)
      const caseData = getMaCase(caseId)
      if (caseData) {
        // 适配：将 maData 转换为 indicatorData
        return {
          ...caseData,
          indicatorData: (caseData as any).maData as IndicatorData[],
        }
      }
      return null
    }
    default:
      console.warn(`未找到指标 ${indicatorId} 的数据生成器`)
      return null
  }
}

/**
 * 计算指标数据（统一入口）
 */
export async function calculateIndicator(
  indicatorId: string,
  klines: Kline[],
  params: Record<string, number>
): Promise<IndicatorData[]> {
  switch (indicatorId) {
    case 'macd': {
      const { calculateMACD } = await import(`@/core/indicators/macd`)
      return calculateMACD(klines, params)
    }
    case 'ma': {
      const { calculateMA } = await import(`@/core/indicators/ma`)
      return calculateMA(klines, params) as IndicatorData[]
    }
    default:
      return []
  }
}
