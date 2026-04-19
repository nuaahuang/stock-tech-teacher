<script setup lang="ts">
/**
 * 特征点跳转标签栏组件
 * 设计规范: 分析工坊 v2.0 — chip 样式, 幽灵边框, 全大写标签
 */

import { computed } from 'vue'
import { FeatureType } from '@/core/macd/types'
import type { Feature } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  features?: Feature[]
  currentIndex?: number
  highlightedType?: string | null
  onJump?: (type: string, index: number) => void
  onClearHighlight?: () => void
  onMouseEnter?: (feature: Feature, event: MouseEvent) => void
}>(), {
  features: () => [],
  currentIndex: -1,
  highlightedType: null,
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
        color: featureTypeColors[f.type] || '#0049DB',
        count: 0,
        firstIndex: f.index,
        allIndices: [],
        isHighlighted: false,
      })
    }
    const group = grouped.get(f.type)!
    group.count++
    group.allIndices.push(f.index)
  }
  // 判断高亮状态
  const features = Array.from(grouped.values())
  features.forEach(group => {
    group.isHighlighted = group.type === props.highlightedType
  })
  return features
})

function jumpToFeature(group: GroupedFeature) {
  if (group.isHighlighted) {
    props.onClearHighlight()
  } else {
    props.onJump(group.type, group.firstIndex)
  }
}

function handleMouseEnter(group: GroupedFeature, event: MouseEvent) {
  const firstFeature = props.features.find(f => f.type === group.type && f.index === group.firstIndex)
  if (firstFeature) props.onMouseEnter?.(firstFeature, event)
}
</script>

<template>
  <div v-if="jumpableFeatures.length > 0" class="feature-jump-bar">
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
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --primary: #0049DB;
  --on-primary: #FFFFFF;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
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
  /* 幽灵边框: 20% outline_variant 混合 tag_color */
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

@media (max-width: 768px) {
  .feature-jump-bar { padding: 6px 10px; }
  .feature-tags { gap: 4px; }
  .feature-tag { padding: 2px 8px; font-size: 10px; }
}
</style>
