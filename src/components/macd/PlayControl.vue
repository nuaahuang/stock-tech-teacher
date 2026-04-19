<script setup lang="ts">
/**
 * 播放控制面板组件
 * 提供播放/暂停、单步控制、速度调节、进度条、特征点跳转等功能
 */

import { computed, onMounted, onUnmounted } from 'vue'
import { useAnimationStore } from '@/stores/animation.store'
import type { PlaybackSpeed, Feature } from '@/core/macd/types'
import { FeatureType } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  /** 特征点列表 */
  features?: Feature[]
}>(), {
  features: () => [],
})

const animationStore = useAnimationStore()

// 计算属性
const isPlaying = computed(() => animationStore.isPlaying)
const currentIndex = computed(() => animationStore.currentIndex)
const totalBars = computed(() => animationStore.totalBars)
const progress = computed(() => animationStore.progressPercent)
const speed = computed(() => animationStore.speed)
const isLooping = computed(() => animationStore.isLooping)
const isAtStart = computed(() => animationStore.isAtStart)
const isAtEnd = computed(() => animationStore.isAtEnd)

// 速度选项
const speedOptions: PlaybackSpeed[] = [0.5, 1, 2, 5]

// 特征点类型映射
const featureTypeLabels: Record<FeatureType, string> = {
  [FeatureType.GoldenCross]: '金叉',
  [FeatureType.DeathCross]: '死叉',
  [FeatureType.TopDivergence]: '顶背离',
  [FeatureType.BottomDivergence]: '底背离',
  [FeatureType.ZeroAxisSupport]: '零轴支撑',
  [FeatureType.ZeroAxisResistance]: '零轴压制',
  [FeatureType.HistogramContraction]: '柱体收缩',
  [FeatureType.HistogramExpansion]: '柱体放大',
  [FeatureType.DoubleGoldenCross]: '二次金叉',
  [FeatureType.FailedGoldenCross]: '失败金叉',
}

// 特征点颜色
const featureTypeColors: Record<FeatureType, string> = {
  [FeatureType.GoldenCross]: '#FFD700',
  [FeatureType.DeathCross]: '#EF4444',
  [FeatureType.TopDivergence]: '#EF4444',
  [FeatureType.BottomDivergence]: '#10B981',
  [FeatureType.ZeroAxisSupport]: '#10B981',
  [FeatureType.ZeroAxisResistance]: '#EF4444',
  [FeatureType.HistogramContraction]: '#F59E0B',
  [FeatureType.HistogramExpansion]: '#F59E0B',
  [FeatureType.DoubleGoldenCross]: '#FFD700',
  [FeatureType.FailedGoldenCross]: '#EF4444',
}

// 跳转到的特征点列表
const jumpableFeatures = computed(() => {
  return props.features.map(f => ({
    ...f,
    label: featureTypeLabels[f.type] || f.type,
    color: featureTypeColors[f.type] || '#2196F3',
    isCurrent: f.index === currentIndex.value,
  }))
})

/**
 * 切换播放/暂停
 */
function togglePlayPause() {
  animationStore.togglePlayPause()
}

/**
 * 单步前进
 */
function stepForward() {
  animationStore.stepForward()
}

/**
 * 单步后退
 */
function stepBackward() {
  animationStore.stepBackward()
}

/**
 * 跳转开头
 */
function seekToStart() {
  animationStore.seekToStart()
}

/**
 * 跳转末尾
 */
function seekToEnd() {
  animationStore.seekToEnd()
}

/**
 * 切换循环
 */
function toggleLoop() {
  animationStore.toggleLoop()
}

/**
 * 设置速度
 */
function setSpeed(newSpeed: PlaybackSpeed) {
  animationStore.setSpeed(newSpeed)
}

/**
 * 跳转到特征点
 */
function jumpToFeature(index: number) {
  animationStore.seekTo(index)
}

/**
 * 处理进度条点击
 */
function handleProgressClick(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const percent = ((event.clientX - rect.left) / rect.width) * 100
  animationStore.seekToPercent(Math.max(0, Math.min(100, percent)))
}

/**
 * 键盘快捷键处理
 */
function handleKeydown(event: KeyboardEvent) {
  // 如果用户正在输入框中，不触发快捷键
  if ((event.target as HTMLElement).tagName === 'INPUT') {
    return
  }

  switch (event.key) {
    case ' ':
      event.preventDefault()
      togglePlayPause()
      break
    case 'ArrowLeft':
      event.preventDefault()
      stepBackward()
      break
    case 'ArrowRight':
      event.preventDefault()
      stepForward()
      break
    case 'Home':
      event.preventDefault()
      seekToStart()
      break
    case 'End':
      event.preventDefault()
      seekToEnd()
      break
    case 'r':
    case 'R':
      // 重置播放
      event.preventDefault()
      seekToStart()
      break
    case 'l':
    case 'L':
      // 切换循环
      event.preventDefault()
      toggleLoop()
      break
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="play-control" role="toolbar" aria-label="播放控制">
    <!-- 特征点跳转标签 -->
    <div v-if="jumpableFeatures.length > 0" class="feature-tags">
      <button
        v-for="feature in jumpableFeatures"
        :key="feature.id"
        class="feature-tag"
        :class="{ active: feature.isCurrent }"
        :style="{ '--tag-color': feature.color }"
        @click="jumpToFeature(feature.index)"
        :title="`跳转到第 ${feature.index + 1} 帧: ${feature.label}`"
      >
        {{ feature.label }}
      </button>
    </div>

    <!-- 播放/暂停按钮 -->
    <button
      class="control-btn play-btn"
      :class="{ playing: isPlaying }"
      @click="togglePlayPause"
      :aria-label="isPlaying ? '暂停' : '播放'"
    >
      <!-- 播放图标 -->
      <svg v-if="!isPlaying" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
      <!-- 暂停图标 -->
      <svg v-else viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
      </svg>
    </button>

    <!-- 单步后退 -->
    <button
      class="control-btn"
      @click="stepBackward"
      :disabled="isAtStart"
      aria-label="单步后退"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
      </svg>
    </button>

    <!-- 单步前进 -->
    <button
      class="control-btn"
      @click="stepForward"
      :disabled="isAtEnd"
      aria-label="单步前进"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
      </svg>
    </button>

    <!-- 进度条 -->
    <div class="progress-container" @click="handleProgressClick">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${progress}%` }" />
        <div class="progress-thumb" :style="{ left: `${progress}%` }" />
      </div>
    </div>

    <!-- 进度文本 -->
    <div class="progress-text">
      {{ currentIndex + 1 }} / {{ totalBars }}
    </div>

    <!-- 速度选择 -->
    <div class="speed-selector">
      <button
        v-for="s in speedOptions"
        :key="s"
        class="speed-btn"
        :class="{ active: speed === s }"
        @click="setSpeed(s)"
      >
        {{ s }}x
      </button>
    </div>

    <!-- 循环切换 -->
    <button
      class="control-btn loop-btn"
      :class="{ active: isLooping }"
      @click="toggleLoop"
      aria-label="循环播放"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
      </svg>
    </button>

    <!-- 跳转开头 -->
    <button
      class="control-btn"
      @click="seekToStart"
      :disabled="isAtStart"
      aria-label="跳转开头"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6 1.41-1.41zM6 6h2v12H6V6z" />
      </svg>
    </button>

    <!-- 跳转末尾 -->
    <button
      class="control-btn"
      @click="seekToEnd"
      :disabled="isAtEnd"
      aria-label="跳转末尾"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6-1.41 1.41zM16 6h2v12h-2V6z" />
      </svg>
    </button>

    <!-- 快捷键提示 -->
    <div class="shortcuts-hint" aria-hidden="true">
      <span class="hint-item">
        <kbd>Space</kbd> 播放/暂停
      </span>
      <span class="hint-item">
        <kbd>←</kbd><kbd>→</kbd> 单步
      </span>
    </div>
  </div>
</template>

<style scoped>
.play-control {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  flex-wrap: wrap;
}

/* 特征点标签 */
.feature-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  width: 100%;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.feature-tag {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--tag-color, #2196F3);
  border-radius: 12px;
  background: transparent;
  color: var(--tag-color, #2196F3);
  cursor: pointer;
  transition: all 0.2s ease;
}

.feature-tag:hover {
  background: var(--tag-color, #2196F3);
  color: white;
}

.feature-tag.active {
  background: var(--tag-color, #2196F3);
  color: white;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.control-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.control-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.control-btn:focus {
  outline: none;
  box-shadow: 0 0 0 2px #2196F3;
}

.control-btn svg {
  width: 20px;
  height: 20px;
}

/* 播放按钮特殊样式 */
.play-btn {
  width: 44px;
  height: 44px;
  background: #2196F3;
  color: white;
}

.play-btn:hover {
  background: #1976D2;
}

.play-btn.playing {
  background: #FF9800;
}

.play-btn.playing:hover {
  background: #F57C00;
}

/* 循环按钮 */
.loop-btn.active {
  background: rgba(33, 150, 243, 0.3);
  color: #2196F3;
}

/* 进度条 */
.progress-container {
  flex: 1;
  height: 24px;
  display: flex;
  align-items: center;
  cursor: pointer;
  min-width: 100px;
}

.progress-bar {
  position: relative;
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: visible;
}

.progress-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: #2196F3;
  border-radius: 3px;
  transition: width 0.1s ease;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  background: #2196F3;
  border: 2px solid white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: left 0.1s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.progress-container:hover .progress-thumb {
  transform: translate(-50%, -50%) scale(1.2);
}

/* 进度文本 */
.progress-text {
  font-size: 12px;
  font-family: monospace;
  opacity: 0.7;
  min-width: 60px;
  text-align: center;
}

/* 速度选择 */
.speed-selector {
  display: flex;
  gap: 4px;
}

.speed-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.speed-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.speed-btn.active {
  background: #2196F3;
  color: white;
}

/* 响应式 */
@media (max-width: 768px) {
  .play-control {
    flex-wrap: wrap;
    justify-content: center;
  }

  .progress-container {
    order: -1;
    width: 100%;
    margin-bottom: 8px;
  }

  .shortcuts-hint {
    display: none;
  }
}

/* 快捷键提示 */
.shortcuts-hint {
  display: flex;
  gap: 12px;
  margin-left: auto;
  font-size: 11px;
  opacity: 0.5;
}

.hint-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

kbd {
  display: inline-block;
  padding: 2px 5px;
  font-size: 10px;
  font-family: inherit;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.05);
}
</style>
