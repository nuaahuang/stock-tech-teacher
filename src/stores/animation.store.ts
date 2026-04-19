/**
 * 动画播放状态管理
 * 管理 MACD 动画播放控制、速度和进度
 * 严格遵循宪法 v1.0：性能优先，无未来函数
 */

import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { PlaybackSpeed, Feature, PlaybackProgress } from '@/core/macd/types'

export const useAnimationStore = defineStore('animation', () => {
  // ============================================
  // 状态
  // ============================================

  /** 是否正在播放 */
  const isPlaying = ref(false)

  /** 当前播放到的索引 */
  const currentIndex = ref(0)

  /** 播放速度 */
  const speed = ref<PlaybackSpeed>(1)

  /** 是否循环播放 */
  const isLooping = ref(false)

  /** 总数据点数量 */
  const totalBars = ref(0)

  /** 是否在关键点暂停 */
  const isPausedAtFeature = ref(false)

  /** 当前关键点 */
  const currentFeature = ref<Feature | null>(null)

  /** 播放定时器 */
  let playTimer: ReturnType<typeof setInterval> | null = null

  /** 上次播放的案例 ID（用于进度记忆） */
  const lastCaseId = ref<string | null>(null)

  /** 播放进度记忆 */
  const progressMemory = ref<Map<string, number>>(new Map())

  /** 是否启用进度记忆 */
  const enableProgressMemory = ref(true)

  // ============================================
  // 计算属性
  // ============================================

  /** 播放进度 */
  const progress = computed<PlaybackProgress>(() => {
    const percentage = totalBars.value > 0
      ? Math.round((currentIndex.value / totalBars.value) * 100)
      : 0

    return {
      current: currentIndex.value,
      percentage,
      atKeyFeature: currentFeature.value?.autoPause ?? false,
      currentFeature: currentFeature.value ?? undefined,
    }
  })

  /** 是否到达末尾 */
  const isAtEnd = computed(() => currentIndex.value >= totalBars.value - 1)

  /** 是否在开头 */
  const isAtStart = computed(() => currentIndex.value <= 0)

  /** 播放速率（毫秒） */
  const playIntervalMs = computed(() => {
    // 基础速度：每秒 1 帧（1000ms）
    // 速度倍数：0.5x = 2000ms, 1x = 1000ms, 2x = 500ms, 5x = 200ms
    return 1000 / speed.value
  })

  /** 进度条位置 */
  const progressPercent = computed(() => {
    if (totalBars.value === 0) return 0
    return (currentIndex.value / totalBars.value) * 100
  })

  // ============================================
  // 方法
  // ============================================

  /**
   * 设置总数据点数量
   */
  function setTotalBars(total: number) {
    totalBars.value = total
    // 确保当前索引不超出范围
    if (currentIndex.value >= total) {
      currentIndex.value = total - 1
    }
  }

  /**
   * 开始播放
   */
  function play() {
    if (isAtEnd.value && !isLooping.value) {
      // 如果到达末尾且不循环，则重置到开头
      currentIndex.value = 0
    }

    isPlaying.value = true
    isPausedAtFeature.value = false
    performance.mark('animation-play')

    // 清除现有定时器
    stopTimer()

    // 启动播放定时器
    playTimer = setInterval(() => {
      if (currentIndex.value < totalBars.value - 1) {
        currentIndex.value++
      } else if (isLooping.value) {
        currentIndex.value = 0
      } else {
        pause()
      }
    }, playIntervalMs.value)
  }

  /**
   * 暂停播放
   */
  function pause() {
    isPlaying.value = false
    isPausedAtFeature.value = false
    stopTimer()
    performance.mark('animation-pause')
  }

  /**
   * 停止播放并重置
   */
  function stop() {
    isPlaying.value = false
    isPausedAtFeature.value = false
    currentIndex.value = 0
    currentFeature.value = null
    stopTimer()
    performance.mark('animation-stop')
  }

  /**
   * 单步前进
   */
  function stepForward() {
    if (currentIndex.value < totalBars.value - 1) {
      currentIndex.value++
      performance.mark('animation-step-forward')
    }
  }

  /**
   * 单步后退
   */
  function stepBackward() {
    if (currentIndex.value > 0) {
      currentIndex.value--
      performance.mark('animation-step-backward')
    }
  }

  /**
   * 跳转到指定索引
   */
  function seekTo(index: number) {
    if (index >= 0 && index < totalBars.value) {
      currentIndex.value = index
      performance.mark('animation-seek')
    }
  }

  /**
   * 跳转到进度百分比位置
   */
  function seekToPercent(percent: number) {
    const index = Math.round((percent / 100) * totalBars.value)
    seekTo(Math.max(0, Math.min(index, totalBars.value - 1)))
  }

  /**
   * 跳转到开头
   */
  function seekToStart() {
    seekTo(0)
  }

  /**
   * 跳转到末尾
   */
  function seekToEnd() {
    seekTo(totalBars.value - 1)
  }

  /**
   * 设置播放速度
   */
  function setSpeed(newSpeed: PlaybackSpeed) {
    speed.value = newSpeed

    // 如果正在播放，需要重启定时器以应用新速度
    if (isPlaying.value) {
      pause()
      play()
    }

    performance.mark('animation-speed-change')
  }

  /**
   * 切换循环播放
   */
  function toggleLoop() {
    isLooping.value = !isLooping.value
  }

  /**
   * 设置循环播放
   */
  function setLoop(loop: boolean) {
    isLooping.value = loop
  }

  /**
   * 在关键点暂停
   */
  function pauseAtFeature(feature: Feature) {
    pause()
    isPausedAtFeature.value = true
    currentFeature.value = feature

    // 如果设置了暂停时长，则在时长后自动恢复
    if (feature.pauseDuration && feature.pauseDuration > 0) {
      setTimeout(() => {
        if (isPausedAtFeature.value) {
          isPausedAtFeature.value = false
          currentFeature.value = null
        }
      }, feature.pauseDuration)
    }
  }

  /**
   * 清除关键点暂停状态
   */
  function clearFeaturePause() {
    isPausedAtFeature.value = false
    currentFeature.value = null
  }

  /**
   * 切换播放/暂停
   */
  function togglePlayPause() {
    if (isPlaying.value) {
      pause()
    } else {
      play()
    }
  }

  /**
   * 重置播放状态
   */
  function reset() {
    stop()
    speed.value = 1
    isLooping.value = false
  }

  /**
   * 停止定时器
   */
  function stopTimer() {
    if (playTimer) {
      clearInterval(playTimer)
      playTimer = null
    }
  }

  /**
   * 保存播放进度
   */
  function saveProgress(caseId: string) {
    if (!enableProgressMemory.value) return

    const key = `progress_${caseId}`
    const currentProgress = {
      index: currentIndex.value,
      timestamp: Date.now(),
    }

    progressMemory.value.set(key, JSON.stringify(currentProgress))
  }

  /**
   * 恢复播放进度
   */
  function restoreProgress(caseId: string): number | null {
    if (!enableProgressMemory.value) return null

    const key = `progress_${caseId}`
    const saved = progressMemory.value.get(key)

    if (saved) {
      try {
        const progress = JSON.parse(saved)
        // 检查进度是否过期（超过 30 分钟）
        const isExpired = Date.now() - progress.timestamp > 30 * 60 * 1000

        if (!isExpired && progress.index < totalBars.value) {
          return progress.index
        }
      } catch {
        // 忽略解析错误
      }
    }

    return null
  }

  /**
   * 设置案例 ID（用于进度记忆）
   */
  function setCaseId(caseId: string) {
    // 保存当前案例的进度
    if (lastCaseId.value && lastCaseId.value !== caseId) {
      saveProgress(lastCaseId.value)
    }

    lastCaseId.value = caseId

    // 尝试恢复进度
    const savedIndex = restoreProgress(caseId)
    if (savedIndex !== null) {
      seekTo(savedIndex)
    } else {
      seekToStart()
    }
  }

  /**
   * 清除进度记忆
   */
  function clearProgressMemory() {
    progressMemory.value.clear()
  }

  /**
   * 启用/禁用进度记忆
   */
  function setEnableProgressMemory(enabled: boolean) {
    enableProgressMemory.value = enabled
  }

  /**
   * 预加载相邻案例数据（预留接口）
   */
  function preloadAdjacentCases(caseIds: string[], currentId: string) {
    // 预留接口，实际实现可在数据层完成
    const currentIndex = caseIds.indexOf(currentId)
    const adjacentIds = [
      caseIds[currentIndex - 1],
      caseIds[currentIndex + 1],
    ].filter(Boolean)

    return adjacentIds
  }

  // ============================================
  // 导出
  // ============================================

  return {
    // 状态
    isPlaying,
    currentIndex,
    speed,
    isLooping,
    totalBars,
    isPausedAtFeature,
    currentFeature,
    lastCaseId,
    progressMemory,
    enableProgressMemory,

    // 计算属性
    progress,
    isAtEnd,
    isAtStart,
    playIntervalMs,
    progressPercent,

    // 方法
    setTotalBars,
    play,
    pause,
    stop,
    stepForward,
    stepBackward,
    seekTo,
    seekToPercent,
    seekToStart,
    seekToEnd,
    setSpeed,
    toggleLoop,
    setLoop,
    pauseAtFeature,
    clearFeaturePause,
    togglePlayPause,
    reset,
    stopTimer,
    saveProgress,
    restoreProgress,
    setCaseId,
    clearProgressMemory,
    setEnableProgressMemory,
    preloadAdjacentCases,
  }
})
