<script setup lang="ts">
/**
 * 特征点悬浮信息卡片组件
 * 设计规范: 分析工坊 v2.0 — 玻璃拟态 (85% opacity + 24px backdrop-blur)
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
  if (!props.feature) return '#0049DB'
  return featureTypeColors[props.feature.type] || '#0049DB'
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
/* 玻璃拟态: surface_container_lowest 85% + 24px backdrop-blur */
.feature-tooltip {
  --surface-container-lowest: #FFFFFF;
  --primary: #0049DB;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  position: fixed;
  z-index: 1000;
  width: 280px;
  padding: 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--surface-container-lowest) 85%, transparent);
  /* 幽灵边框: 20% outline_variant */
  border: 1px solid color-mix(in srgb, var(--outline-variant) 20%, transparent);
  /* 环境阴影: on_surface 6%, blur 32px, spread -4px */
  box-shadow: 0 8px 32px -4px rgba(25, 28, 30, 0.06);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  pointer-events: none;
  color: var(--on-surface);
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
  background: color-mix(in srgb, var(--tip-color) 8%, transparent);
  border-radius: 4px;
  font-family: 'Inter', sans-serif;
}

.feature-priority {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 500;
  font-family: 'Inter', sans-serif;
}

.feature-priority.high { background: color-mix(in srgb, #9E3500 8%, transparent); color: #9E3500; }
.feature-priority.medium { background: color-mix(in srgb, #E65100 8%, transparent); color: #E65100; }
.feature-priority.low { background: color-mix(in srgb, var(--on-surface-variant) 8%, transparent); color: var(--on-surface-variant); }

.feature-title {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 8px;
  color: var(--on-surface);
  padding-bottom: 8px;
  font-family: 'Inter', sans-serif;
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
  font-family: 'Inter', sans-serif;
}

.info-val {
  line-height: 1.4;
  color: var(--on-surface);
  font-family: 'Inter', sans-serif;
}

.info-row.warn .info-key { color: #E65100; }
.info-row.warn .info-val { color: #E65100; font-style: italic; }

.info-row.detect {
  padding: 4px 8px;
  background: color-mix(in srgb, var(--primary) 4%, transparent);
  border-radius: 4px;
}
.info-row.detect .info-key { color: var(--primary); font-size: 10px; }
.info-row.detect .info-val { font-size: 11px; opacity: 0.85; }

.tooltip-footer {
  margin-top: 8px;
  padding-top: 6px;
}

.frame-index {
  font-size: 10px;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  color: var(--on-surface-variant);
}

/* 动画 */
.tooltip-fade-enter-active, .tooltip-fade-leave-active { transition: opacity 0.15s, transform 0.15s; }
.tooltip-fade-enter-from, .tooltip-fade-leave-to { opacity: 0; transform: translateX(-8px); }
</style>
