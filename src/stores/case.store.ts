/**
 * 案例状态管理
 * 管理教学案例库、当前案例和加载状态
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  TeachingCase,
  TeachingCaseMeta,
  CaseCategory,
  Difficulty,
  CandlestickData,
  LineData,
  HistogramData,
} from '@/core/macd/types'
import {
  TEACHING_CASES,
  CASE_METADATA,
  getCaseById,
  getCasesByCategory,
  getCasesByDifficulty,
  validateCaseData,
} from '@/core/macd/dataGenerator'
import { useMacdStore } from './macd.store'
import { useAnimationStore } from './animation.store'

export const useCaseStore = defineStore('case', () => {
  // ============================================
  // 状态
  // ============================================

  /** 案例元数据列表 */
  const caseList = ref<TeachingCaseMeta[]>(CASE_METADATA)

  /** 当前选中的案例 */
  const currentCase = ref<TeachingCase | null>(null)

  /** 当前案例 ID */
  const currentCaseId = ref<string | null>(null)

  /** 是否正在加载 */
  const isLoading = ref(false)

  /** 加载错误 */
  const error = ref<string | null>(null)

  /** 分类筛选 */
  const categoryFilter = ref<CaseCategory | null>(null)

  /** 难度筛选 */
  const difficultyFilter = ref<Difficulty | null>(null)

  /** 收藏的案例 ID 列表 */
  const favoriteCaseIds = ref<Set<string>>(new Set())

  // ============================================
  // 计算属性
  // ============================================

  /** 是否有案例数据 */
  const hasCurrentCase = computed(() => currentCase.value !== null)

  /** 当前案例名称 */
  const currentCaseName = computed(() => currentCase.value?.name ?? '')

  /** 当前案例 K 线数据 */
  const currentKlines = computed<CandlestickData[]>(() => {
    return currentCase.value?.klines ?? []
  })

  /** 当前案例 MACD 数据 */
  const currentMacdData = computed(() => {
    return currentCase.value?.macdData ?? []
  })

  /** 当前案例特征点 */
  const currentFeatures = computed(() => {
    return currentCase.value?.features ?? []
  })

  /** K 线数量 */
  const klineCount = computed(() => currentKlines.value.length)

  /** MACD 数据数量 */
  const macdDataCount = computed(() => currentMacdData.value.length)

  /** 特征点数量 */
  const featureCount = computed(() => currentFeatures.value.length)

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

  /** 收藏的案例列表 */
  const favoriteCases = computed(() => {
    return caseList.value.filter(c => favoriteCaseIds.value.has(c.id))
  })

  /** 是否为收藏案例 */
  const isFavorite = computed(() => {
    return (caseId: string) => favoriteCaseIds.value.has(caseId)
  })

  /** 案例索引（当前是列表中第几个） */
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
   * 加载案例
   */
  async function loadCase(caseId: string): Promise<boolean> {
    isLoading.value = true
    error.value = null

    performance.mark('case-load-start')

    try {
      const caseData = getCaseById(caseId)

      if (!caseData) {
        error.value = `案例 ${caseId} 不存在`
        return false
      }

      // 验证案例数据
      const validation = validateCaseData(caseData)
      if (!validation.valid) {
        error.value = validation.errors.join(', ')
        return false
      }

      currentCase.value = caseData
      currentCaseId.value = caseId

      // 更新 MACD store
      const macdStore = useMacdStore()
      macdStore.setMacdData(caseData.macdData)

      // 更新动画 store
      const animationStore = useAnimationStore()
      animationStore.setTotalBars(caseData.macdData.length)
      animationStore.seekToStart()

      performance.mark('case-load-end')
      performance.measure('case-load', 'case-load-start', 'case-load-end')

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
    if (!hasNextCase.value) {
      return false
    }

    return loadCase(nextCaseId.value!)
  }

  /**
   * 加载上一个案例
   */
  async function loadPreviousCase(): Promise<boolean> {
    if (!hasPreviousCase.value) {
      return false
    }

    return loadCase(previousCaseId.value!)
  }

  /**
   * 关闭当前案例
   */
  function closeCase() {
    currentCase.value = null
    currentCaseId.value = null

    // 清空 MACD store
    const macdStore = useMacdStore()
    macdStore.clearMacdData()

    // 重置动画 store
    const animationStore = useAnimationStore()
    animationStore.reset()
  }

  /**
   * 设置分类筛选
   */
  function setCategoryFilter(category: CaseCategory | null) {
    categoryFilter.value = category
  }

  /**
   * 设置难度筛选
   */
  function setDifficultyFilter(difficulty: Difficulty | null) {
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
   * 切换收藏
   */
  function toggleFavorite(caseId: string) {
    if (favoriteCaseIds.value.has(caseId)) {
      favoriteCaseIds.value.delete(caseId)
    } else {
      favoriteCaseIds.value.add(caseId)
    }
  }

  /**
   * 设置收藏
   */
  function setFavorite(caseId: string, favorite: boolean) {
    if (favorite) {
      favoriteCaseIds.value.add(caseId)
    } else {
      favoriteCaseIds.value.delete(caseId)
    }
  }

  /**
   * 刷新案例列表（重新加载元数据）
   */
  function refreshCaseList() {
    caseList.value = CASE_METADATA
  }

  /**
   * 清除错误
   */
  function clearError() {
    error.value = null
  }

  // ============================================
  // 导出
  // ============================================

  return {
    // 状态
    caseList,
    currentCase,
    currentCaseId,
    isLoading,
    error,
    categoryFilter,
    difficultyFilter,
    favoriteCaseIds,

    // 计算属性
    hasCurrentCase,
    currentCaseName,
    currentKlines,
    currentMacdData,
    currentFeatures,
    klineCount,
    macdDataCount,
    featureCount,
    filteredCaseList,
    favoriteCases,
    isFavorite,
    currentCaseIndex,
    hasNextCase,
    hasPreviousCase,
    nextCaseId,
    previousCaseId,

    // 方法
    loadCase,
    loadFirstCase,
    loadNextCase,
    loadPreviousCase,
    closeCase,
    setCategoryFilter,
    setDifficultyFilter,
    clearFilters,
    toggleFavorite,
    setFavorite,
    refreshCaseList,
    clearError,
  }
})
