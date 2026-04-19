<script setup lang="ts">
/**
 * 播放控制面板组件
 * 设计规范: 分析工坊 v2.0 — 渐变CTA, 幽灵边框, 全大写标签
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
  [FeatureType.GoldenCross]: '#E65100',
  [FeatureType.DeathCross]: '#9E3500',
  [FeatureType.TopDivergence]: '#9E3500',
  [FeatureType.BottomDivergence]: '#2E7D32',
  [FeatureType.ZeroAxisSupport]: '#2E7D32',
  [FeatureType.ZeroAxisResistance]: '#9E3500',
  [FeatureType.HistogramContraction]: '#E65100',
  [FeatureType.HistogramExpansion]: '#E65100',
  [FeatureType.HistogramExpansionAboveZero]: '#2E7D32',
  [FeatureType.HistogramContractionAboveZero]: '#E65100',
  [FeatureType.HistogramExpansionBelowZero]: '#9E3500',
  [FeatureType.HistogramContractionBelowZero]: '#0049DB',
  [FeatureType.DoubleGoldenCross]: '#E65100',
  [FeatureType.FailedGoldenCross]: '#9E3500',
}

const jumpableFeatures = computed(() => {
  return props.features.map(f => ({
    ...f,
    label: featureTypeLabels[f.type] || f.type,
    color: featureTypeColors[f.type] || '#0049DB',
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
      <!-- 播放按钮: 渐变CTA -->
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

      <!-- 速度选择: chip 样式 -->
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
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #D1D3D6;
  --primary: #0049DB;
  --primary-container: #2962FF;
  --on-primary: #FFFFFF;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 20px;
  background: var(--surface-container-low);
  /* 无线条铁律: 无border-top */
}

/* 特征点标签: 全大写标签 */
.feature-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding-bottom: 8px;
}

.feature-tag {
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 500;
  /* 幽灵边框: 20% outline_variant */
  border: 1px solid color-mix(in srgb, var(--outline-variant) 20%, var(--tag-color));
  border-radius: 10px;
  background: color-mix(in srgb, var(--tag-color) 6%, transparent);
  color: var(--tag-color);
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'Inter', sans-serif;
}

.feature-tag:hover {
  background: color-mix(in srgb, var(--tag-color) 15%, transparent);
}

.feature-tag.active {
  background: var(--tag-color);
  color: var(--on-primary);
  border-color: var(--tag-color);
  font-weight: 600;
}

/* 控制行 */
.controls-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 按钮基类: surface_container_high fill */
.ctrl-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: var(--surface-container-high);
  color: var(--on-surface);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}

.ctrl-btn:hover:not(:disabled) {
  background: var(--surface-container-highest);
}

.ctrl-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.ctrl-btn:focus {
  outline: none;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 40%, transparent);
}

.ctrl-btn svg {
  width: 16px;
  height: 16px;
}

.ctrl-btn.active {
  background: color-mix(in srgb, var(--primary) 12%, transparent);
  color: var(--primary);
}

/* 播放按钮: 渐变CTA */
.play-btn {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--primary), var(--primary-container));
  color: var(--on-primary);
  border-radius: 8px;
}

.play-btn:hover {
  opacity: 0.9;
  box-shadow: 0 4px 16px rgba(0, 73, 219, 0.25);
}

.play-btn.playing {
  background: linear-gradient(135deg, #E65100, #FF6D00);
}

.play-btn.playing:hover {
  box-shadow: 0 4px 16px rgba(230, 81, 0, 0.25);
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
  background: var(--surface-container-highest);
  border-radius: 2px;
}

.progress-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-container));
  border-radius: 2px;
  transition: width 0.1s;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  background: var(--primary-container);
  border: 2px solid var(--surface-container-lowest);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: left 0.1s;
  box-shadow: 0 0 8px rgba(0, 73, 219, 0.3);
}

.progress-container:hover .progress-thumb {
  transform: translate(-50%, -50%) scale(1.2);
}

.progress-text {
  font-size: 11px;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  color: var(--on-surface-variant);
  min-width: 50px;
  text-align: center;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* 速度选择: chip 样式 */
.speed-group {
  display: flex;
  gap: 2px;
  background: var(--surface-container-high);
  border-radius: 8px;
  padding: 2px;
}

.speed-btn {
  padding: 3px 7px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--on-surface-variant);
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'Inter', sans-serif;
}

.speed-btn:hover {
  color: var(--on-surface);
}

.speed-btn.active {
  background: var(--surface-container-lowest);
  color: var(--primary);
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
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
