<script setup lang="ts">
/**
 * 特征点悬浮信息卡片组件
 * 显示特征点的详细信息
 */

import { computed } from 'vue'
import { FeatureType, FeaturePriority } from '@/core/macd/types'
import type { Feature } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  /** 特征点数据 */
  feature?: Feature | null
  /** 是否显示 */
  visible: boolean
  /** 位置 */
  position?: { x: number; y: number }
  /** 主题 */
  theme?: 'dark' | 'light'
}>(), {
  feature: null,
  visible: false,
  position: () => ({ x: 0, y: 0 }),
  theme: 'dark',
})

// 特征类型标签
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

// 特征类型颜色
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

// 优先级标签
const priorityLabels: Record<FeaturePriority, string> = {
  [FeaturePriority.High]: '重要',
  [FeaturePriority.Medium]: '一般',
  [FeaturePriority.Low]: '辅助',
}

// 特征标签和颜色
const featureLabel = computed(() => {
  if (!props.feature) return ''
  return featureTypeLabels[props.feature.type] || props.feature.type
})

const featureColor = computed(() => {
  if (!props.feature) return '#2196F3'
  return featureTypeColors[props.feature.type] || '#2196F3'
})

const priorityLabel = computed(() => {
  if (!props.feature) return ''
  return priorityLabels[props.feature.priority] || ''
})

// 位置样式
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
      :class="theme"
      :style="tooltipStyle"
    >
      <!-- 头部 -->
      <div class="tooltip-header">
        <span
          class="feature-badge"
          :style="{ backgroundColor: featureColor }"
        >
          {{ featureLabel }}
        </span>
        <span class="feature-priority" :class="feature.priority">
          {{ priorityLabel }}
        </span>
      </div>

      <!-- 标题 -->
      <h4 class="feature-title">{{ feature.description }}</h4>

      <!-- 详情 -->
      <div class="tooltip-content">
        <div class="info-item">
          <span class="info-label">现象</span>
          <span class="info-text">{{ feature.explanation.phenomenon }}</span>
        </div>

        <div class="info-item">
          <span class="info-label">原因</span>
          <span class="info-text">{{ feature.explanation.reason }}</span>
        </div>

        <div class="info-item">
          <span class="info-label">交易意义</span>
          <span class="info-text">{{ feature.explanation.tradingSignificance }}</span>
        </div>

        <div v-if="feature.explanation.注意事项" class="info-item warning">
          <span class="info-label">注意事项</span>
          <span class="info-text">{{ feature.explanation.注意事项 }}</span>
        </div>
      </div>

      <!-- 底部索引 -->
      <div class="tooltip-footer">
        <span class="feature-index">第 {{ feature.index + 1 }} 帧</span>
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
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

/* 深色主题 */
.feature-tooltip.dark {
  background: rgba(40, 40, 60, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.feature-tooltip.dark .info-label {
  color: rgba(255, 255, 255, 0.6);
}

/* 浅色主题 */
.feature-tooltip.light {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: #333333;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.feature-tooltip.light .info-label {
  color: rgba(0, 0, 0, 0.6);
}

/* 头部 */
.tooltip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.feature-badge {
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  border-radius: 4px;
}

.feature-priority {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.feature-tooltip.light .feature-priority {
  background: rgba(0, 0, 0, 0.05);
}

.feature-priority.high {
  color: #EF4444;
}

.feature-priority.medium {
  color: #F59E0B;
}

.feature-priority.low {
  color: #10B981;
}

/* 标题 */
.feature-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 10px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.feature-tooltip.light .feature-title {
  border-bottom-color: rgba(0, 0, 0, 0.1);
}

/* 内容 */
.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-text {
  font-size: 13px;
  line-height: 1.4;
}

.info-item.warning .info-text {
  color: #F59E0B;
}

/* 底部 */
.tooltip-footer {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.feature-tooltip.light .tooltip-footer {
  border-top-color: rgba(0, 0, 0, 0.1);
}

.feature-index {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.feature-tooltip.light .feature-index {
  color: rgba(0, 0, 0, 0.4);
}

/* 动画 */
.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
