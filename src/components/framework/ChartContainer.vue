<script setup lang="ts">
/**
 * 通用图表容器组件
 * 整合图表、播放线和特征点标注
 */

import { ref, computed, watch } from 'vue'
import { useAnimationStore } from '@/stores/animation.store'
import type { Feature, Kline, IndicatorData } from './types'
import MaChart from '@/components/charts/MaChart.vue'

const props = defineProps<{
  config: {
    meta: { id: string; name: string }
    featureTypes: { type: string; label: string; color: string }[]
  }
  klines: Kline[]
  indicatorData: IndicatorData[]
  features: Feature[]
  highlightIndex?: number | null
}>()

const emit = defineEmits<{
  clearHighlight: []
}>()

const animationStore = useAnimationStore()
const chartRef = ref<any>(null)
const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)
const highlightedType = ref<string | null>(null)

// 跳转到特征点
function scrollToFeature(index: number) {
  chartRef.value?.scrollToFeature(index)
}

// 清除高亮
function clearHighlight() {
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
  highlightedType.value = null
}

// 处理跳转特征点
function handleJumpToFeature(type: string, index: number) {
  if (highlightedType.value === type) {
    highlightedType.value = null
    tooltipVisible.value = false
    chartRef.value?.clearHighlight()
    emit('clearHighlight')
  } else {
    highlightedType.value = type
    chartRef.value?.scrollToFeature(index)
    const feature = props.features.find(f => f.index === index)
    if (feature) {
      hoveredFeature.value = feature
      const chartArea = document.querySelector('.chart-area')
      if (chartArea) {
        const rect = chartArea.getBoundingClientRect()
        tooltipPosition.value = { x: rect.right - 300, y: rect.top + 100 }
      }
      tooltipVisible.value = true
    }
  }
}

// 清除高亮（从外部）
function handleClearHighlight() {
  highlightedType.value = null
  tooltipVisible.value = false
  emit('clearHighlight')
}

// 鼠标移动处理
function handleChartMouseMove(event: MouseEvent) {
  if (highlightedType.value !== null) {
    const feature = props.features.find(f => f.index === animationStore.currentIndex)
    if (feature) {
      tooltipPosition.value = { x: event.clientX, y: event.clientY }
      if (!tooltipVisible.value) tooltipVisible.value = true
    }
  }
}

// 获取特征类型的颜色
function getFeatureColor(type: string): string {
  const featureType = props.config.featureTypes.find(f => f.type === type)
  return featureType?.color || '#FFD700'
}

// 获取特征类型的标签
function getFeatureLabel(type: string): string {
  const featureType = props.config.featureTypes.find(f => f.type === type)
  return featureType?.label || type
}

// 按类型分组特征点
const featuresByType = computed(() => {
  const grouped: Record<string, Feature[]> = {}
  for (const feature of props.features) {
    if (!grouped[feature.type]) {
      grouped[feature.type] = []
    }
    grouped[feature.type].push(feature)
  }
  return grouped
})

defineExpose({ scrollToFeature, clearHighlight })
</script>

<template>
  <div class="chart-container-wrapper">
    <!-- 图表区域 -->
    <div class="chart-area" @mousemove="handleChartMouseMove">
      <!-- MA 图表 -->
      <MaChart
        v-if="config.meta.id === 'ma'"
        ref="chartRef"
        :kline-data="klines"
        :ma-data="indicatorData as any[]"
        :features="features"
        :current-index="animationStore.currentIndex"
        :is-playing="animationStore.isPlaying"
      />
      <!-- 其他指标的占位符 -->
      <div v-else class="chart-placeholder">
        <p>图表组件 - {{ config.meta.name }}</p>
        <p class="chart-info">K线: {{ klines.length }} | 特征点: {{ features.length }}</p>
      </div>
    </div>

    <!-- 特征跳转条 -->
    <div class="feature-jump-bar">
      <div class="feature-types">
        <div
          v-for="(typeFeatures, type) in featuresByType"
          :key="type"
          class="feature-type-group"
        >
          <button
            class="feature-type-btn"
            :class="{ active: highlightedType === type }"
            :style="{ '--type-color': getFeatureColor(type) }"
            @click="handleJumpToFeature(type, typeFeatures[0].index)"
          >
            <span class="type-dot"></span>
            <span class="type-label">{{ getFeatureLabel(type) }}</span>
            <span class="type-count">{{ typeFeatures.length }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 特征提示 -->
    <Teleport to="body">
      <div
        v-if="tooltipVisible && hoveredFeature"
        class="feature-tooltip"
        :style="{ left: `${tooltipPosition.x}px`, top: `${tooltipPosition.y}px` }"
      >
        <div class="tooltip-header">
          <span
            class="tooltip-type"
            :style="{ color: getFeatureColor(hoveredFeature.type) }"
          >
            {{ getFeatureLabel(hoveredFeature.type) }}
          </span>
          <span class="tooltip-time">{{ hoveredFeature.time }}</span>
        </div>
        <p class="tooltip-desc">{{ hoveredFeature.description }}</p>
        <p class="tooltip-explanation">{{ hoveredFeature.explanation.tradingSignificance }}</p>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.chart-container-wrapper {
  --surface-container-lowest: #FFFFFF;
  --surface-container-low: #F2F4F7;
  --primary: #0049DB;
  --outline-variant: #C3C5D8;

  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.chart-area {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 16px 16px 0 16px;
  box-sizing: border-box;
  background: var(--surface-container-lowest);
}

.chart-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--surface-container-low);
  border-radius: 8px;
  color: var(--on-surface-variant, #44474E);
  font-family: 'Inter', sans-serif;
}

.chart-info {
  font-size: 12px;
  color: var(--outline-variant);
  margin-top: 8px;
}

/* 特征跳转条 */
.feature-jump-bar {
  padding: 10px 16px 14px;
  margin: 12px 16px 0;
  background: var(--surface-container-lowest);
  border-radius: 8px;
}

.feature-types {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.feature-type-group {
  display: flex;
}

.feature-type-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 6px;
  background: var(--surface-container-low);
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'Inter', sans-serif;
}

.feature-type-btn:hover {
  background: color-mix(in srgb, var(--type-color) 10%, var(--surface-container-low));
}

.feature-type-btn.active {
  background: color-mix(in srgb, var(--type-color) 15%, var(--surface-container-low));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--type-color) 30%, transparent);
}

.type-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--type-color);
}

.type-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--type-color);
}

.type-count {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--type-color) 15%, transparent);
  color: var(--type-color);
}

/* 特征提示 */
.feature-tooltip {
  position: fixed;
  z-index: 1000;
  max-width: 280px;
  padding: 12px 14px;
  background: var(--surface-container-lowest, #FFFFFF);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  font-family: 'Inter', sans-serif;
}

.tooltip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.tooltip-type {
  font-size: 12px;
  font-weight: 700;
}

.tooltip-time {
  font-size: 10px;
  color: var(--on-surface-variant, #44474E);
}

.tooltip-desc {
  font-size: 13px;
  font-weight: 600;
  color: var(--on-surface, #191C1E);
  margin: 0 0 6px 0;
}

.tooltip-explanation {
  font-size: 11px;
  color: var(--on-surface-variant, #44474E);
  margin: 0;
  line-height: 1.4;
}
</style>
