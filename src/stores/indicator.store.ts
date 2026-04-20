/**
 * 通用指标状态管理
 * 管理所有指标页面的参数配置、数据和可见性
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  IndicatorConfig,
  CaseMeta,
  TeachingCase,
  Kline,
  IndicatorData,
  Feature,
} from '@/components/framework/types'
import { getCaseMetadata as getCaseMetadataFromGenerator, getCaseById as fetchCaseById } from '@/core/indicators/dataGenerator'

export const useIndicatorStore = defineStore('indicator', () => {
  // ============================================
  // 状态
  // ============================================

  /** 当前指标配置 */
  const config = ref<IndicatorConfig | null>(null)

  /** 案例元数据列表 */
  const caseList = ref<CaseMeta[]>([])

  /** 当前选中的案例数据 */
  const currentCase = ref<TeachingCase | null>(null)

  /** 当前案例 ID */
  const currentCaseId = ref<string | null>(null)

  /** 是否正在加载 */
  const isLoading = ref(false)

  /** 加载错误 */
  const error = ref<string | null>(null)

  /** 指标参数 */
  const params = ref<Record<string, number>>({})

  /** 子指标可见性 */
  const visibility = ref<Record<string, boolean>>({})

  /** 分类筛选 */
  const categoryFilter = ref<string | null>(null)

  /** 难度筛选 */
  const difficultyFilter = ref<string | null>(null)

  // ============================================
  // 计算属性
  // ============================================

  /** 是否有案例数据 */
  const hasData = computed(() => currentCase.value !== null)

  /** 当前案例名称 */
  const currentCaseName = computed(() => currentCase.value?.name ?? '')

  /** 图表数据 */
  const chartData = computed(() => {
    if (!currentCase.value) {
      return { klines: [] as Kline[], indicatorData: [] as IndicatorData[] }
    }
    return {
      klines: currentCase.value.klines,
      indicatorData: currentCase.value.indicatorData,
    }
  })

  /** 当前案例特征点 */
  const features = computed<Feature[]>(() => {
    return currentCase.value?.features ?? []
  })

  /** K线数量 */
  const klineCount = computed(() => currentCase.value?.klines.length ?? 0)

  /** 特征点数量 */
  const featureCount = computed(() => currentCase.value?.features.length ?? 0)

  /** 过滤后的案例列表 */
  const filteredCaseList = computed(() => {
    let cases = caseList.value

    if (categoryFilter.value) {
      cases = cases.filter(c => c.category === categoryFilter.value)
    }

    if (difficultyFilter.value) {
      cases = cases.filter(c => c.difficulty === difficultyFilter.value)
    }

    return cases
  })

  /** 案例索引 */
  const currentCaseIndex = computed(() => {
    if (!currentCaseId.value) return -1
    return filteredCaseList.value.findIndex(c => c.id === currentCaseId.value)
  })

  /** 是否有下一个案例 */
  const hasNextCase = computed(() => {
    return currentCaseIndex.value < filteredCaseList.value.length - 1
  })

  /** 是否有上一个案例 */
  const hasPreviousCase = computed(() => {
    return currentCaseIndex.value > 0
  })

  /** 下一个案例 ID */
  const nextCaseId = computed(() => {
    if (!hasNextCase.value) return null
    return filteredCaseList.value[currentCaseIndex.value + 1].id
  })

  /** 上一个案例 ID */
  const previousCaseId = computed(() => {
    if (!hasPreviousCase.value) return null
    return filteredCaseList.value[currentCaseIndex.value - 1].id
  })

  // ============================================
  // 方法
  // ============================================

  /**
   * 初始化指标配置
   * 先重置状态，再加载新数据，防止 MA↔EMA 切换时旧数据残留
   */
  async function initialize(indicatorConfig: IndicatorConfig, initialCaseId?: string) {
    // 先重置所有状态
    config.value = null
    caseList.value = []
    currentCase.value = null
    currentCaseId.value = null
    isLoading.value = true
    error.value = null
    params.value = {}
    visibility.value = {}
    categoryFilter.value = null
    difficultyFilter.value = null

    // 设置新配置
    config.value = indicatorConfig
    params.value = { ...indicatorConfig.defaultParams }
    visibility.value = { ...indicatorConfig.defaultVisibility }

    // 加载案例列表
    await loadCaseList(indicatorConfig.meta.id)

    // 加载初始案例
    if (initialCaseId) {
      await loadCase(initialCaseId)
    } else {
      await loadFirstCase()
    }
  }

  /**
   * 加载案例列表
   */
  async function loadCaseList(indicatorId: string) {
    caseList.value = await getCaseMetadataFromGenerator(indicatorId)
  }

  /**
   * 加载案例
   */
  async function loadCase(caseId: string): Promise<boolean> {
    if (!config.value) {
      // 组件切换时可能会触发，不显示错误
      return false
    }

    isLoading.value = true
    error.value = null

    try {
      const caseData = await fetchCaseById(config.value.meta.id, caseId)

      if (!caseData) {
        error.value = `案例 ${caseId} 不存在`
        return false
      }

      currentCase.value = caseData
      currentCaseId.value = caseId

      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载案例失败'
      return false
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 加载第一个案例
   */
  async function loadFirstCase(): Promise<boolean> {
    if (filteredCaseList.value.length === 0) {
      error.value = '没有可用的案例'
      return false
    }

    return loadCase(filteredCaseList.value[0].id)
  }

  /**
   * 加载下一个案例
   */
  async function loadNextCase(): Promise<boolean> {
    if (!hasNextCase.value) return false
    return loadCase(nextCaseId.value!)
  }

  /**
   * 加载上一个案例
   */
  async function loadPreviousCase(): Promise<boolean> {
    if (!hasPreviousCase.value) return false
    return loadCase(previousCaseId.value!)
  }

  /**
   * 设置参数
   */
  function updateParams(newParams: Partial<Record<string, number>>) {
    params.value = { ...params.value, ...newParams }
  }

  /**
   * 更新可见性
   */
  function updateVisibility(newVisibility: Partial<Record<string, boolean>>) {
    visibility.value = { ...visibility.value, ...newVisibility }
  }

  /**
   * 设置分类筛选
   */
  function setCategoryFilter(category: string | null) {
    categoryFilter.value = category
  }

  /**
   * 设置难度筛选
   */
  function setDifficultyFilter(difficulty: string | null) {
    difficultyFilter.value = difficulty
  }

  /**
   * 清除筛选
   */
  function clearFilters() {
    categoryFilter.value = null
    difficultyFilter.value = null
  }

  /**
   * 清除错误
   */
  function clearError() {
    error.value = null
  }

  /**
   * 重置状态
   */
  function reset() {
    config.value = null
    caseList.value = []
    currentCase.value = null
    currentCaseId.value = null
    isLoading.value = false
    error.value = null
    params.value = {}
    visibility.value = {}
    categoryFilter.value = null
    difficultyFilter.value = null
  }

  // ============================================
  // 导出
  // ============================================

  return {
    // 状态
    config,
    caseList,
    currentCase,
    currentCaseId,
    isLoading,
    error,
    params,
    visibility,
    categoryFilter,
    difficultyFilter,

    // 计算属性
    hasData,
    currentCaseName,
    chartData,
    features,
    klineCount,
    featureCount,
    filteredCaseList,
    currentCaseIndex,
    hasNextCase,
    hasPreviousCase,
    nextCaseId,
    previousCaseId,

    // 方法
    initialize,
    loadCase,
    loadFirstCase,
    loadNextCase,
    loadPreviousCase,
    updateParams,
    updateVisibility,
    setCategoryFilter,
    setDifficultyFilter,
    clearFilters,
    clearError,
    reset,
  }
})
