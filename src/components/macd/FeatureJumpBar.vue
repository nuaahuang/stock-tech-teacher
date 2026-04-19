<script setup lang="ts">
/**
 * 特征点跳转标签栏组件
 * 提供特征点标签按钮，点击可跳转到对应位置
 */

import { computed } from 'vue'
import { FeatureType } from '@/core/macd/types'
import type { Feature } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  features?: Feature[]
  currentIndex?: number
  highlightIndex?: number | null
  onJump?: (index: number) => void
  onClearHighlight?: () => void
  onMouseEnter?: (feature: Feature, event: MouseEvent) => void
}>(), {
  features: () => [],
  currentIndex: -1,
  highlightIndex: null,
  onJump: () => {},
  onClearHighlight: () => {},
  onMouseEnter: () => {},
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

interface GroupedFeature {
  type: FeatureType
  label: string
  color: string
  count: number
  firstIndex: number
  allIndices: number[]
  isHighlighted: boolean
}

const jumpableFeatures = computed<GroupedFeature[]>(() => {
  const grouped = new Map<FeatureType, GroupedFeature>()
  for (const f of props.features) {
    if (!grouped.has(f.type)) {
      grouped.set(f.type, {
        type: f.type,
        label: featureTypeLabels[f.type] || f.type,
        color: featureTypeColors[f.type] || '#58a6ff',
        count: 0,
        firstIndex: f.index,
        allIndices: [],
        isHighlighted: false,
      })
    }
    const group = grouped.get(f.type)!
    group.count++
    group.allIndices.push(f.index)
    if (props.highlightIndex !== null && props.highlightIndex !== undefined && group.allIndices.includes(props.highlightIndex)) {
      group.isHighlighted = true
    }
  }
  return Array.from(grouped.values())
})

function jumpToFeature(group: GroupedFeature) {
  if (group.isHighlighted) {
    props.onClearHighlight()
  } else {
    props.onJump(group.firstIndex)
  }
}

function handleMouseEnter(group: GroupedFeature, event: MouseEvent) {
  const firstFeature = props.features.find(f => f.type === group.type && f.index === group.firstIndex)
  if (firstFeature) props.onMouseEnter?.(firstFeature, event)
}
</script>

<template>
  <div v-if="jumpableFeatures.length > 0" class="feature-jump-bar">
    <span class="bar-label">特征</span>
    <div class="feature-tags">
      <button
        v-for="group in jumpableFeatures"
        :key="group.type"
        class="feature-tag"
        :class="{ active: group.isHighlighted }"
        :style="{ '--tag-color': group.color }"
        @click="jumpToFeature(group)"
        @mouseenter="(e) => handleMouseEnter(group, e)"
        :title="`${group.label} (${group.count}个)`"
      >
        {{ group.label }}{{ group.count > 1 ? ` ×${group.count}` : '' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.feature-jump-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  background: rgba(22, 27, 34, 0.6);
}

.bar-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6e7681;
  flex-shrink: 0;
}

.feature-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.feature-tag {
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 500;
  border: 1px solid color-mix(in srgb, var(--tag-color) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--tag-color) 6%, transparent);
  color: var(--tag-color);
  cursor: pointer;
  transition: all 0.15s;
}

.feature-tag:hover {
  background: color-mix(in srgb, var(--tag-color) 18%, transparent);
}

.feature-tag.active {
  background: var(--tag-color);
  color: #0d1117;
  border-color: var(--tag-color);
  font-weight: 600;
}

@media (max-width: 768px) {
  .feature-jump-bar { padding: 6px 10px; }
  .feature-tags { gap: 4px; }
  .feature-tag { padding: 2px 8px; font-size: 10px; }
}
</style>
