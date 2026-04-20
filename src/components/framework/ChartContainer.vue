<script setup lang="ts">
/**
 * 通用图表容器组件
 * 整合图表、播放线和特征点标注
 * 设计规范: 分析工坊 v2.0 — 玻璃拟态 tooltip + chip 样式跳转条
 */

import { ref, computed, watch } from 'vue'
import { useAnimationStore } from '@/stores/animation.store'
import type { Feature, Kline, IndicatorData } from './types'
import MaChart from '@/components/charts/MaChart.vue'
import EmaChart from '@/components/charts/EmaChart.vue'

const props = withDefaults(defineProps<{
  config: {
    meta: { id: string; name: string }
    featureTypes: { type: string; label: string; color: string; priority?: string }[]
  }
  klines: Kline[]
  indicatorData: IndicatorData[]
  features: Feature[]
  highlightIndex?: number | null
  visibility?: Record<string, boolean>
}>(), {
  visibility: () => ({}),
})

const emit = defineEmits<{
  clearHighlight: []
}>()

const animationStore = useAnimationStore()
const maChartRef = ref<any>(null)
const emaChartRef = ref<any>(null)
const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)
const highlightedType = ref<string | null>(null)

// 计算当前图表引用
const chartRef = computed(() => {
  if (props.config.meta.id === 'ma') {
    return maChartRef.value
  } else if (props.config.meta.id === 'ema') {
    return emaChartRef.value
  }
  return null
})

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
    currentHighlightIndex.value = null
    tooltipVisible.value = false
    chartRef.value?.clearHighlight()
    emit('clearHighlight')
  } else {
    highlightedType.value = type
    currentHighlightIndex.value = index
    chartRef.value?.scrollToFeature(index)
    // 高亮后自动显示 tooltip（初始位置在图表区域中心）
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
  currentHighlightIndex.value = null
  tooltipVisible.value = false
  emit('clearHighlight')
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

// 获取特征类型的优先级
function getFeaturePriority(type: string): string {
  const featureType = props.config.featureTypes.find(f => f.type === type)
  return featureType?.priority || 'medium'
}

// 获取特征 explanation 中的检测逻辑（中文 key）
function getDetectionLogic(feature: Feature): string {
  return (feature.explanation as any)['检测逻辑'] || ''
}

// 当前高亮的特征索引
const currentHighlightIndex = ref<number | null>(null)

// 图表区域鼠标移动 — tooltip 跟随鼠标
function handleChartMouseMove(event: MouseEvent) {
  if (currentHighlightIndex.value !== null) {
    const feature = props.features.find(f => f.index === currentHighlightIndex.value)
    if (feature) {
      hoveredFeature.value = feature
      tooltipPosition.value = { x: event.clientX, y: event.clientY }
      if (!tooltipVisible.value) {
        tooltipVisible.value = true
      }
    }
  }
}

// 图表区域鼠标离开
function handleChartMouseLeave() {
  // 不隐藏 tooltip，因为高亮状态还在
  // tooltip 只在高亮取消时才隐藏
}

// 优先级标签
const priorityLabels: Record<string, string> = {
  high: '重要',
  medium: '一般',
  low: '辅助',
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
    <div
      class="chart-area"
      @mousemove="handleChartMouseMove"
      @mouseleave="handleChartMouseLeave"
    >
      <!-- MA 图表 -->
      <div v-if="config.meta.id === 'ma'" class="chart-wrapper">
        <MaChart
          ref="maChartRef"
          :kline-data="klines"
          :ma-data="indicatorData as any[]"
          :features="features"
          :current-index="animationStore.currentIndex"
          :is-playing="animationStore.isPlaying"
          :visibility="visibility"
          class="ma-chart"
        />
      </div>
      <!-- EMA 图表 -->
      <div v-else-if="config.meta.id === 'ema'" class="chart-wrapper">
        <EmaChart
          ref="emaChartRef"
          :klines="klines"
          :indicator-data="indicatorData"
          :features="features"
          :params="{}"
          :visibility="visibility"
          class="ema-chart"
        />
      </div>
      <!-- 其他指标的占位符 -->
      <div v-else class="chart-placeholder">
        <p>图表组件 - {{ config.meta.name }}</p>
        <p class="chart-info">K线: {{ klines.length }} | 特征点: {{ features.length }}</p>
      </div>
    </div>

    <!-- 特征跳转条 — chip 样式 -->
    <div v-if="Object.keys(featuresByType).length > 0" class="feature-jump-bar">
      <div class="feature-tags">
        <button
          v-for="(typeFeatures, type) in featuresByType"
          :key="type"
          class="feature-tag"
          :class="{ active: highlightedType === type }"
          :style="{ '--tag-color': getFeatureColor(type as string) }"
          @click="handleJumpToFeature(type as string, typeFeatures[0].index)"
          :title="`${getFeatureLabel(type as string)} (${typeFeatures.length}个)`"
        >
          {{ getFeatureLabel(type as string) }}{{ typeFeatures.length > 1 ? ` ×${typeFeatures.length}` : '' }}
        </button>
      </div>
    </div>

    <!-- 特征提示 — 玻璃拟态（与 MACD FeatureTooltip 一致） -->
    <Teleport to="body">
      <Transition name="tooltip-fade">
        <div
          v-if="tooltipVisible && hoveredFeature"
          class="feature-tooltip"
          :style="[{ left: `${tooltipPosition.x + 15}px`, top: `${tooltipPosition.y}px` }, { '--tip-color': getFeatureColor(hoveredFeature.type) }]"
        >
          <!-- 头部 -->
          <div class="tooltip-header">
            <span class="feature-badge">{{ getFeatureLabel(hoveredFeature.type) }}</span>
            <span class="feature-priority" :class="hoveredFeature.priority">{{ priorityLabels[hoveredFeature.priority] || '' }}</span>
          </div>

          <!-- 标题 -->
          <h4 class="feature-title">{{ hoveredFeature.description }}</h4>

          <!-- 详情 -->
          <div class="tooltip-body">
            <div class="info-row">
              <span class="info-key">现象</span>
              <span class="info-val">{{ hoveredFeature.explanation.phenomenon }}</span>
            </div>
            <div class="info-row">
              <span class="info-key">原因</span>
              <span class="info-val">{{ hoveredFeature.explanation.reason }}</span>
            </div>
            <div class="info-row">
              <span class="info-key">意义</span>
              <span class="info-val">{{ hoveredFeature.explanation.tradingSignificance }}</span>
            </div>
            <div v-if="hoveredFeature.explanation.notes" class="info-row warn">
              <span class="info-key">注意</span>
              <span class="info-val">{{ hoveredFeature.explanation.notes }}</span>
            </div>
            <div v-if="getDetectionLogic(hoveredFeature)" class="info-row detect">
              <span class="info-key">检测</span>
              <span class="info-val">{{ getDetectionLogic(hoveredFeature) }}</span>
            </div>
          </div>

          <!-- 底部 -->
          <div class="tooltip-footer">
            <span class="frame-index">帧 {{ hoveredFeature.index + 1 }}</span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.chart-container-wrapper {
  --surface-container-lowest: #FFFFFF;
  --surface-container-low: #F2F4F7;
  --primary: #0049DB;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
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
  padding: 16px 16px 0px 16px;
  box-sizing: border-box;
}

.chart-wrapper {
  width: 100%;
  height: 100%;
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
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

.chart-info {
  font-size: 12px;
  color: var(--outline-variant);
  margin-top: 8px;
}

/* 特征跳转条 — chip 样式 */
.feature-jump-bar {
  padding: 10px 16px 14px;
  margin: 12px 16px 0;
  background: var(--surface-container-lowest);
  border-radius: 8px;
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
  color: #FFFFFF;
  border-color: var(--tag-color);
  font-weight: 600;
}

/* 特征提示 */
.feature-tooltip {
  position: fixed;
  z-index: 1000;
  width: 280px;
  padding: 12px;
  border-radius: 8px;
  background: #FFFFFF;
  border: 1px solid #C3C5D8;
  box-shadow: 0 4px 16px rgba(25, 28, 30, 0.08);
  pointer-events: none;
  color: #191C1E;
  font-family: 'Inter', sans-serif;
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
}

.feature-priority {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 500;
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
  color: var(--on-surface);
}

.info-row.warn .info-key { color: #E65100; }
.info-row.warn .info-val { color: #E65100; font-style: italic; }

.info-row.detect {
  padding: 4px 8px;
  background: rgba(0, 73, 219, 0.08);
  border-radius: 4px;
}
.info-row.detect .info-key { color: var(--primary); font-size: 10px; }
.info-row.detect .info-val { font-size: 11px; }

.tooltip-footer {
  margin-top: 8px;
  padding-top: 6px;
}

.frame-index {
  font-size: 10px;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  color: var(--on-surface-variant);
}

/* tooltip 动画 */
.tooltip-fade-enter-active, .tooltip-fade-leave-active { transition: opacity 0.15s, transform 0.15s; }
.tooltip-fade-enter-from, .tooltip-fade-leave-to { opacity: 0; transform: translateX(-8px); }
</style>
