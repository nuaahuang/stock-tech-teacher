/**
 * MACD 状态管理
 * 管理 MACD 参数配置、指标数据和子指标可见性
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  MACDParams,
  MACDIndicator,
  SubIndicatorVisibility,
  MACDChartTheme,
} from '@/core/macd/types'
import {
  DEFAULT_MACD_PARAMS,
  DEFAULT_SUB_INDICATOR_VISIBILITY,
} from '@/core/macd/types'

export const useMacdStore = defineStore('macd', () => {
  // ============================================
  // 状态
  // ============================================

  /** MACD 参数 */
  const params = ref<MACDParams>({ ...DEFAULT_MACD_PARAMS })

  /** 当前 MACD 指标数据 */
  const macdData = ref<MACDIndicator[]>([])

  /** 子指标可见性 */
  const visibility = ref<SubIndicatorVisibility>({ ...DEFAULT_SUB_INDICATOR_VISIBILITY })

  /** 图表主题 */
  const theme = ref<MACDChartTheme>('dark')

  /** 是否显示水印 */
  const showWatermark = ref(true)

  // ============================================
  // 计算属性
  // ============================================

  /** DIF 数据（用于图表） */
  const difData = computed(() => {
    return macdData.value.map(d => ({
      time: d.time,
      value: d.dif,
    }))
  })

  /** DEA 数据（用于图表） */
  const deaData = computed(() => {
    return macdData.value.map(d => ({
      time: d.time,
      value: d.dea,
    }))
  })

  /** MACD 柱状图数据（用于图表） */
  const histogramData = computed(() => {
    return macdData.value.map(d => ({
      time: d.time,
      value: d.macd,
      color: d.macd >= 0 ? '#26a69a' : '#ef5350',
    }))
  })

  /** 是否有 MACD 数据 */
  const hasData = computed(() => macdData.value.length > 0)

  /** MACD 数据点数量 */
  const dataCount = computed(() => macdData.value.length)

  /** 最新 DIF 值 */
  const latestDif = computed(() => {
    if (!hasData.value) return null
    return macdData.value[macdData.value.length - 1].dif
  })

  /** 最新 DEA 值 */
  const latestDea = computed(() => {
    if (!hasData.value) return null
    return macdData.value[macdData.value.length - 1].dea
  })

  /** 最新 MACD 柱值 */
  const latestMacd = computed(() => {
    if (!hasData.value) return null
    return macdData.value[macdData.value.length - 1].macd
  })

  // ============================================
  // 方法
  // ============================================

  /**
   * 设置 MACD 参数
   */
  function setParams(newParams: Partial<MACDParams>) {
    params.value = { ...params.value, ...newParams }
    performance.mark('macd-params-changed')
  }

  /**
   * 重置 MACD 参数为默认值
   */
  function resetParams() {
    params.value = { ...DEFAULT_MACD_PARAMS }
  }

  /**
   * 设置 MACD 指标数据
   */
  function setMacdData(data: MACDIndicator[]) {
    performance.mark('macd-data-set-start')
    macdData.value = data
    performance.mark('macd-data-set-end')
    performance.measure('macd-data-set', 'macd-data-set-start', 'macd-data-set-end')
  }

  /**
   * 清空 MACD 数据
   */
  function clearMacdData() {
    macdData.value = []
  }

  /**
   * 更新子指标可见性
   */
  function setVisibility(indicator: keyof SubIndicatorVisibility, visible: boolean) {
    visibility.value[indicator] = visible
  }

  /**
   * 批量更新子指标可见性
   */
  function setVisibilityAll(vis: Partial<SubIndicatorVisibility>) {
    visibility.value = { ...visibility.value, ...vis }
  }

  /**
   * 重置子指标可见性为默认值
   */
  function resetVisibility() {
    visibility.value = { ...DEFAULT_SUB_INDICATOR_VISIBILITY }
  }

  /**
   * 切换子指标可见性
   */
  function toggleVisibility(indicator: keyof SubIndicatorVisibility) {
    visibility.value[indicator] = !visibility.value[indicator]
  }

  /**
   * 设置主题
   */
  function setTheme(newTheme: MACDChartTheme) {
    theme.value = newTheme
  }

  /**
   * 切换主题
   */
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  /**
   * 设置水印显示
   */
  function setWatermarkVisible(visible: boolean) {
    showWatermark.value = visible
  }

  // ============================================
  // 导出
  // ============================================

  return {
    // 状态
    params,
    macdData,
    visibility,
    theme,
    showWatermark,

    // 计算属性
    difData,
    deaData,
    histogramData,
    hasData,
    dataCount,
    latestDif,
    latestDea,
    latestMacd,

    // 方法
    setParams,
    resetParams,
    setMacdData,
    clearMacdData,
    setVisibility,
    setVisibilityAll,
    resetVisibility,
    toggleVisibility,
    setTheme,
    toggleTheme,
    setWatermarkVisible,
  }
})
