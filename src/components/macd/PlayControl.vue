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
  features?: Feature[]
}>(), {
  features: () => [],
})

const animationStore = useAnimationStore()

const isPlaying = computed(() => animationStore.isPlaying)
const currentIndex = computed(() => animationStore.currentIndex)
const totalBars = computed(() => animationStore.totalBars)
const progress = computed(() => animationStore.progressPercent)
const speed = computed(() => animationStore.speed)
const isLooping = computed(() => animationStore.isLooping)
const isAtStart = computed(() => animationStore.isAtStart)
const isAtEnd = computed(() => animationStore.isAtEnd)

const speedOptions: PlaybackSpeed[] = [0.5, 1, 2, 5]

const featureTypeLabels: Record<FeatureType, string> = {
  [FeatureType.GoldenCross]: '金叉',
  [FeatureType.DeathCross]: '死叉',
  [FeatureType.TopDivergence]: '顶背离',
  [FeatureType.BottomDivergence]: '底背离',
  [FeatureType.ZeroAxisSupport]: '零轴支撑',
  [FeatureType.ZeroAxisResistance]: '零轴压制',
  [FeatureType.HistogramContraction]: '柱体收缩',
  [FeatureType.HistogramExpansion]: '柱体放大',
  [FeatureType.HistogramExpansionAboveZero]: '0轴上方放大',
  [FeatureType.HistogramContractionAboveZero]: '0轴上方收缩',
  [FeatureType.HistogramExpansionBelowZero]: '0轴下方放大',
  [FeatureType.HistogramContractionBelowZero]: '0轴下方收缩',
  [FeatureType.DoubleGoldenCross]: '二次金叉',
  [FeatureType.FailedGoldenCross]: '失败金叉',
}

const featureTypeColors: Record<FeatureType, string> = {
  [FeatureType.GoldenCross]: '#e3b341',
  [FeatureType.DeathCross]: '#f85149',
  [FeatureType.TopDivergence]: '#f85149',
  [FeatureType.BottomDivergence]: '#3fb950',
  [FeatureType.ZeroAxisSupport]: '#3fb950',
  [FeatureType.ZeroAxisResistance]: '#f85149',
  [FeatureType.HistogramContraction]: '#d29922',
  [FeatureType.HistogramExpansion]: '#d29922',
  [FeatureType.HistogramExpansionAboveZero]: '#3fb950',
  [FeatureType.HistogramContractionAboveZero]: '#f0883e',
  [FeatureType.HistogramExpansionBelowZero]: '#f85149',
  [FeatureType.HistogramContractionBelowZero]: '#58a6ff',
  [FeatureType.DoubleGoldenCross]: '#e3b341',
  [FeatureType.FailedGoldenCross]: '#f85149',
}

const jumpableFeatures = computed(() => {
  return props.features.map(f => ({
    ...f,
    label: featureTypeLabels[f.type] || f.type,
    color: featureTypeColors[f.type] || '#58a6ff',
    isCurrent: f.index === currentIndex.value,
  }))
})

function togglePlayPause() { animationStore.togglePlayPause() }
function stepForward() { animationStore.stepForward() }
function stepBackward() { animationStore.stepBackward() }
function seekToStart() { animationStore.seekToStart() }
function seekToEnd() { animationStore.seekToEnd() }
function toggleLoop() { animationStore.toggleLoop() }
function setSpeed(newSpeed: PlaybackSpeed) { animationStore.setSpeed(newSpeed) }
function jumpToFeature(index: number) { animationStore.seekTo(index) }

function handleProgressClick(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const percent = ((event.clientX - rect.left) / rect.width) * 100
  animationStore.seekToPercent(Math.max(0, Math.min(100, percent)))
}

function handleKeydown(event: KeyboardEvent) {
  if ((event.target as HTMLElement).tagName === 'INPUT') return
  switch (event.key) {
    case ' ': event.preventDefault(); togglePlayPause(); break
    case 'ArrowLeft': event.preventDefault(); stepBackward(); break
    case 'ArrowRight': event.preventDefault(); stepForward(); break
    case 'Home': event.preventDefault(); seekToStart(); break
    case 'End': event.preventDefault(); seekToEnd(); break
    case 'r': case 'R': event.preventDefault(); seekToStart(); break
    case 'l': case 'L': event.preventDefault(); toggleLoop(); break
  }
}

onMounted(() => { window.addEventListener('keydown', handleKeydown) })
onUnmounted(() => { window.removeEventListener('keydown', handleKeydown) })
</script>

<template>
  <div class="play-control" role="toolbar" aria-label="播放控制">
    <!-- 特征点标签 -->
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

    <!-- 主控制区 -->
    <div class="controls-row">
      <!-- 播放按钮 -->
      <button class="ctrl-btn play-btn" :class="{ playing: isPlaying }" @click="togglePlayPause" :aria-label="isPlaying ? '暂停' : '播放'">
        <svg v-if="!isPlaying" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
      </button>

      <!-- 单步后退 -->
      <button class="ctrl-btn" @click="stepBackward" :disabled="isAtStart" aria-label="单步后退">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" /></svg>
      </button>

      <!-- 单步前进 -->
      <button class="ctrl-btn" @click="stepForward" :disabled="isAtEnd" aria-label="单步前进">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" /></svg>
      </button>

      <!-- 进度条 -->
      <div class="progress-container" @click="handleProgressClick">
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${progress}%` }" />
          <div class="progress-thumb" :style="{ left: `${progress}%` }" />
        </div>
      </div>

      <!-- 进度文本 -->
      <span class="progress-text">{{ currentIndex + 1 }} / {{ totalBars }}</span>

      <!-- 速度选择 -->
      <div class="speed-group">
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

      <!-- 循环 -->
      <button class="ctrl-btn" :class="{ active: isLooping }" @click="toggleLoop" aria-label="循环播放">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" /></svg>
      </button>

      <!-- 跳转首尾 -->
      <button class="ctrl-btn" @click="seekToStart" :disabled="isAtStart" aria-label="跳转开头">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6 1.41-1.41zM6 6h2v12H6V6z" /></svg>
      </button>
      <button class="ctrl-btn" @click="seekToEnd" :disabled="isAtEnd" aria-label="跳转末尾">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6-1.41 1.41zM16 6h2v12h-2V6z" /></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.play-control {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 14px;
  background: #161b22;
  border-top: 1px solid rgba(48, 54, 61, 0.6);
}

/* 特征点标签 */
.feature-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(48, 54, 61, 0.4);
}

.feature-tag {
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 500;
  border: 1px solid color-mix(in srgb, var(--tag-color) 40%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--tag-color) 8%, transparent);
  color: var(--tag-color);
  cursor: pointer;
  transition: all 0.15s;
}

.feature-tag:hover {
  background: color-mix(in srgb, var(--tag-color) 20%, transparent);
}

.feature-tag.active {
  background: var(--tag-color);
  color: #0d1117;
  border-color: var(--tag-color);
  font-weight: 600;
}

/* 控制行 */
.controls-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ctrl-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: rgba(48, 54, 61, 0.4);
  color: #c9d1d9;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}

.ctrl-btn:hover:not(:disabled) {
  background: rgba(48, 54, 61, 0.7);
}

.ctrl-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.ctrl-btn:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.4);
}

.ctrl-btn svg {
  width: 16px;
  height: 16px;
}

.ctrl-btn.active {
  background: rgba(88, 166, 255, 0.2);
  color: #58a6ff;
}

/* 播放按钮 */
.play-btn {
  width: 36px;
  height: 36px;
  background: #238636;
  color: white;
  border-radius: 8px;
}

.play-btn:hover {
  background: #2ea043;
}

.play-btn.playing {
  background: #d29922;
}

.play-btn.playing:hover {
  background: #e3b341;
}

/* 进度条 */
.progress-container {
  flex: 1;
  height: 24px;
  display: flex;
  align-items: center;
  cursor: pointer;
  min-width: 80px;
}

.progress-track {
  position: relative;
  width: 100%;
  height: 4px;
  background: rgba(48, 54, 61, 0.6);
  border-radius: 2px;
}

.progress-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: #58a6ff;
  border-radius: 2px;
  transition: width 0.1s;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  background: #58a6ff;
  border: 2px solid #0d1117;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: left 0.1s;
  box-shadow: 0 0 4px rgba(88, 166, 255, 0.5);
}

.progress-container:hover .progress-thumb {
  transform: translate(-50%, -50%) scale(1.2);
}

.progress-text {
  font-size: 11px;
  font-family: 'SF Mono', 'Cascadia Code', monospace;
  color: #8b949e;
  min-width: 50px;
  text-align: center;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* 速度选择 */
.speed-group {
  display: flex;
  gap: 2px;
  background: rgba(48, 54, 61, 0.3);
  border-radius: 6px;
  padding: 2px;
}

.speed-btn {
  padding: 3px 7px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #8b949e;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.speed-btn:hover {
  color: #c9d1d9;
}

.speed-btn.active {
  background: rgba(88, 166, 255, 0.2);
  color: #58a6ff;
}

/* 响应式 */
@media (max-width: 768px) {
  .controls-row {
    flex-wrap: wrap;
    justify-content: center;
  }

  .progress-container {
    order: -1;
    width: 100%;
    margin-bottom: 6px;
  }
}
</style>
