<script setup lang="ts">
/**
 * 特征点跳转标签栏组件
 * 提供特征点标签按钮，点击可跳转到对应位置
 */

import { computed } from 'vue'
import { FeatureType } from '@/core/macd/types'
import type { Feature } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  /** 特征点列表 */
  features?: Feature[]
  /** 当前索引 */
  currentIndex?: number
  /** 高亮的索引 */
  highlightIndex?: number | null
  /** 点击回调 */
  onJump?: (index: number) => void
  /** 取消高亮回调 */
  onClearHighlight?: () => void
  /** 鼠标进入标签回调 */
  onMouseEnter?: (feature: Feature, event: MouseEvent) => void
}>(), {
  features: () => [],
  currentIndex: -1,
  highlightIndex: null,
  onJump: () => {},
  onClearHighlight: () => {},
  onMouseEnter: () => {},
})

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

// 处理后的特征点列表
const jumpableFeatures = computed(() => {
  return props.features.map(f => ({
    ...f,
    label: featureTypeLabels[f.type] || f.type,
    color: featureTypeColors[f.type] || '#2196F3',
    isCurrent: f.index === props.currentIndex,
    isHighlighted: f.index === props.highlightIndex,
  }))
})

/**
 * 跳转到特征点或取消高亮
 */
function jumpToFeature(feature: Feature) {
  // 如果当前已经是高亮点，点击取消
  if (props.highlightIndex === feature.index) {
    props.onClearHighlight()
  } else {
    // 否则跳转到该位置并高亮
    props.onJump(feature.index)
  }
}

/**
 * 鼠标进入标签
 */
function handleMouseEnter(feature: Feature, event: MouseEvent) {
  props.onMouseEnter?.(feature, event)
}
</script>

<template>
  <div v-if="jumpableFeatures.length > 0" class="feature-jump-bar">
    <span class="bar-label">特征点:</span>
    <div class="feature-tags">
      <button
        v-for="feature in jumpableFeatures"
        :key="feature.id"
        :data-feature-id="feature.id"
        class="feature-tag"
        :class="{ active: feature.isHighlighted }"
        :style="{ '--tag-color': feature.color }"
        @click="jumpToFeature(feature)"
        @mouseenter="handleMouseEnter"
        :title="`跳转到第 ${feature.index + 1} 帧: ${feature.label}`"
      >
        {{ feature.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.feature-jump-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.bar-label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  flex-shrink: 0;
}

.feature-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.feature-tag {
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--tag-color, #2196F3);
  border-radius: 14px;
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

/* 响应式 - 移动端 */
@media (max-width: 768px) {
  .feature-jump-bar {
    padding: 8px 12px;
  }

  .feature-tags {
    gap: 6px;
  }

  .feature-tag {
    padding: 4px 10px;
    font-size: 11px;
  }
}
</style>
