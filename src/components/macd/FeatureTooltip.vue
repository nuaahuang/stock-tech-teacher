<script setup lang="ts">
/**
 * 特征点悬浮信息卡片组件
 * 显示特征点的详细信息
 */

import { computed } from 'vue'
import { FeatureType, FeaturePriority } from '@/core/macd/types'
import type { Feature } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  feature?: Feature | null
  visible: boolean
  position?: { x: number; y: number }
  theme?: 'dark' | 'light'
}>(), {
  feature: null,
  visible: false,
  position: () => ({ x: 0, y: 0 }),
  theme: 'dark',
})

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

const priorityLabels: Record<FeaturePriority, string> = {
  [FeaturePriority.High]: '重要',
  [FeaturePriority.Medium]: '一般',
  [FeaturePriority.Low]: '辅助',
}

const featureLabel = computed(() => {
  if (!props.feature) return ''
  return featureTypeLabels[props.feature.type] || props.feature.type
})

const featureColor = computed(() => {
  if (!props.feature) return '#58a6ff'
  return featureTypeColors[props.feature.type] || '#58a6ff'
})

const priorityLabel = computed(() => {
  if (!props.feature) return ''
  return priorityLabels[props.feature.priority] || ''
})

const tooltipStyle = computed(() => {
  if (!props.position) return {}
  return {
    left: `${props.position.x + 15}px`,
    top: `${props.position.y}px`,
  }
})
</script>

<template>
  <Transition name="tooltip-fade">
    <div
      v-if="visible && feature"
      class="feature-tooltip"
      :style="[{ ...tooltipStyle }, { '--tip-color': featureColor }]"
    >
      <!-- 头部 -->
      <div class="tooltip-header">
        <span class="feature-badge">{{ featureLabel }}</span>
        <span class="feature-priority" :class="feature.priority">{{ priorityLabel }}</span>
      </div>

      <!-- 标题 -->
      <h4 class="feature-title">{{ feature.description }}</h4>

      <!-- 详情 -->
      <div class="tooltip-body">
        <div class="info-row">
          <span class="info-key">现象</span>
          <span class="info-val">{{ feature.explanation.phenomenon }}</span>
        </div>
        <div class="info-row">
          <span class="info-key">原因</span>
          <span class="info-val">{{ feature.explanation.reason }}</span>
        </div>
        <div class="info-row">
          <span class="info-key">意义</span>
          <span class="info-val">{{ feature.explanation.tradingSignificance }}</span>
        </div>
        <div v-if="feature.explanation.注意事项" class="info-row warn">
          <span class="info-key">注意</span>
          <span class="info-val">{{ feature.explanation.注意事项 }}</span>
        </div>
        <div v-if="feature.explanation.检测逻辑" class="info-row detect">
          <span class="info-key">检测</span>
          <span class="info-val">{{ feature.explanation.检测逻辑 }}</span>
        </div>
      </div>

      <!-- 底部 -->
      <div class="tooltip-footer">
        <span class="frame-index">帧 {{ feature.index + 1 }}</span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.feature-tooltip {
  position: fixed;
  z-index: 1000;
  width: 280px;
  padding: 12px;
  border-radius: 8px;
  background: #1c2128;
  border: 1px solid rgba(48, 54, 61, 0.8);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  pointer-events: none;
  color: #c9d1d9;
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.feature-badge {
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  color: var(--tip-color);
  background: color-mix(in srgb, var(--tip-color) 12%, transparent);
  border-radius: 4px;
}

.feature-priority {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 500;
}

.feature-priority.high { background: rgba(248, 81, 73, 0.12); color: #f85149; }
.feature-priority.medium { background: rgba(210, 153, 34, 0.12); color: #d29922; }
.feature-priority.low { background: rgba(139, 148, 158, 0.12); color: #8b949e; }

.feature-title {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 8px;
  color: #e6edf3;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(48, 54, 61, 0.5);
}

.tooltip-body {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.info-row {
  display: flex;
  gap: 8px;
  font-size: 12px;
}

.info-key {
  font-weight: 600;
  min-width: 28px;
  color: var(--tip-color);
  font-size: 10px;
  flex-shrink: 0;
}

.info-val {
  line-height: 1.4;
  color: #c9d1d9;
}

.info-row.warn .info-key { color: #d29922; }
.info-row.warn .info-val { color: #d29922; font-style: italic; }

.info-row.detect {
  padding: 4px 8px;
  background: rgba(88, 166, 255, 0.06);
  border-radius: 4px;
}
.info-row.detect .info-key { color: #58a6ff; font-size: 10px; }
.info-row.detect .info-val { font-size: 11px; opacity: 0.85; }

.tooltip-footer {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid rgba(48, 54, 61, 0.4);
}

.frame-index {
  font-size: 10px;
  font-family: 'SF Mono', 'Cascadia Code', monospace;
  color: #6e7681;
}

/* 动画 */
.tooltip-fade-enter-active, .tooltip-fade-leave-active { transition: opacity 0.15s, transform 0.15s; }
.tooltip-fade-enter-from, .tooltip-fade-leave-to { opacity: 0; transform: translateX(-8px); }
</style>
