<script setup lang="ts">
/**
 * MACD 右侧图表容器组件
 * 整合 K 线图表、MACD 指标图表和特征说明卡片
 */

import { ref, computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import { useAnimationStore } from '@/stores/animation.store'
import MacdChart from '@/components/charts/MacdChart.vue'
import FeatureJumpBar from './FeatureJumpBar.vue'
import FeatureTooltip from './FeatureTooltip.vue'
import type { Feature } from '@/core/macd/types'

const macdStore = useMacdStore()
const caseStore = useCaseStore()
const animationStore = useAnimationStore()

// Refs
const chartRef = ref<InstanceType<typeof MacdChart> | null>(null)

// Tooltip 状态
const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)

// Props
const props = defineProps<{
  features: Feature[]
  highlightIndex?: number | null
}>()

// 跳转到指定位置
function jumpToPosition(index: number) {
  chartRef.value?.scrollToPosition(index)
}

// 跳转到特征点并高亮
function scrollToFeature(index: number) {
  chartRef.value?.scrollToFeature(index)
}

// 高亮指定位置
function highlightFeature(index: number, color?: string) {
  chartRef.value?.highlightFeature(index, color)
}

// 清除高亮
function clearHighlight() {
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
}

// 处理 FeatureJumpBar 的跳转事件
function handleJump(index: number) {
  // 这里触发父组件的事件，让父组件决定如何处理
  emit('jumpToFeature', index)
}

// 处理 FeatureJumpBar 的清除高亮事件
function handleClearHighlight() {
  emit('clearHighlight')
}

// 显示悬浮卡片
function showTooltip(feature: Feature, event: MouseEvent) {
  hoveredFeature.value = feature
  tooltipPosition.value = {
    x: event.clientX,
    y: event.clientY,
  }
  tooltipVisible.value = true
}

// 隐藏悬浮卡片
function hideTooltip() {
  tooltipVisible.value = false
  hoveredFeature.value = null
}

// 处理图表区域鼠标移动
function handleChartMouseMove(event: MouseEvent) {
  // 如果没有高亮点，不显示 tooltip
  if (props.highlightIndex === null || props.highlightIndex === undefined) {
    hideTooltip()
    return
  }

  // 查找对应的高亮特征点
  const feature = props.features.find(f => f.index === props.highlightIndex)
  if (feature) {
    showTooltip(feature, event)
  }
}

// 处理图表区域鼠标离开
function handleChartMouseLeave() {
  hideTooltip()
}

// 处理特征标签栏鼠标进入
function handleBarMouseEnter(event: MouseEvent) {
  // 从事件目标获取 feature 数据
  const button = event.target as HTMLElement
  const featureId = button.dataset.featureId
  if (featureId) {
    const feature = props.features.find(f => f.id === featureId)
    if (feature) {
      showTooltip(feature, event)
    }
  }
}

// 事件
const emit = defineEmits<{
  jumpToFeature: [index: number]
  clearHighlight: []
}>()

// 暴露方法
defineExpose({
  jumpToPosition,
  scrollToFeature,
  highlightFeature,
  clearHighlight,
})

// 计算属性
const klineData = computed(() => caseStore.currentKlines)
const difData = computed(() => macdStore.difData)
const deaData = computed(() => macdStore.deaData)
const histogramData = computed(() => macdStore.histogramData)
const features = computed(() => props.features)
const currentIndex = computed(() => animationStore.currentIndex)
const isPlaying = computed(() => animationStore.isPlaying)
const isDark = computed(() => macdStore.theme === 'dark')
const visibility = computed(() => macdStore.visibility)
const showWatermark = computed(() => macdStore.showWatermark)

// 默认显示全部数据，播放时通过 currentIndex 控制播放头位置
const chartKlineData = computed(() => klineData.value)
const chartDifData = computed(() => difData.value)
const chartDeaData = computed(() => deaData.value)
const chartHistogramData = computed(() => histogramData.value)

// 主题
const theme = computed(() => macdStore.theme)
</script>

<template>
  <div class="macd-chart-container" :class="{ dark: isDark, light: !isDark }">
    <!-- 图表区域 -->
    <div
      class="chart-area"
      @mousemove="handleChartMouseMove"
      @mouseleave="handleChartMouseLeave"
    >
      <MacdChart
        ref="chartRef"
        :kline-data="chartKlineData"
        :dif-data="chartDifData"
        :dea-data="chartDeaData"
        :histogram-data="chartHistogramData"
        :features="features"
        :theme="theme"
        :visibility="visibility"
        :show-watermark="showWatermark"
        :current-index="currentIndex"
        :is-playing="isPlaying"
        :kline-height="300"
        :macd-height="150"
        class="macd-chart"
      />
    </div>

    <!-- 特征说明卡片区 -->
    <div class="feature-cards-area">
      <FeatureJumpBar
        :features="features"
        :current-index="currentIndex"
        :highlight-index="highlightIndex"
        :on-jump="handleJump"
        :on-clear-highlight="handleClearHighlight"
        @mouseenter="handleBarMouseEnter"
      />
    </div>

    <!-- 悬浮信息卡片 -->
    <FeatureTooltip
      :feature="hoveredFeature"
      :visible="tooltipVisible"
      :position="tooltipPosition"
      :theme="theme"
    />
  </div>
</template>

<style scoped>
.macd-chart-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 8px;
  gap: 8px;
}

.macd-chart-container.dark {
  background: #1a1a2e;
}

.macd-chart-container.light {
  background: #f5f5f5;
}

.chart-area {
  flex: 1;
  min-height: 200px;
  border-radius: 8px;
  overflow: hidden;
}

.macd-chart {
  width: 100%;
  height: 100%;
}

.feature-cards-area {
  flex-shrink: 0;
  min-height: 40px;
}
</style>
