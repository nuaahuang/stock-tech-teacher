<script setup lang="ts">
/**
 * MACD 右侧图表容器组件
 * 设计规范: 分析工坊 v2.0 — 40px 图表呼吸空间, 无线条铁律
 */

import { ref, computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import { useAnimationStore } from '@/stores/animation.store'
import MacdChart from '@/components/charts/MacdChart.vue'
import FeatureTooltip from './FeatureTooltip.vue'
import FeatureJumpBar from './FeatureJumpBar.vue'
import type { Feature } from '@/core/macd/types'

const macdStore = useMacdStore()
const caseStore = useCaseStore()
const animationStore = useAnimationStore()

const chartRef = ref<InstanceType<typeof MacdChart> | null>(null)

const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)

// 当前高亮的特征类型
const highlightedType = ref<string | null>(null)
// 当前高亮的特征索引（用于显示 tooltip）
const currentHighlightIndex = ref<number | null>(null)

const props = defineProps<{
  features: Feature[]
  highlightIndex?: number | null
}>()

function jumpToPosition(index: number) {
  chartRef.value?.scrollToPosition(index)
}

function scrollToFeature(index: number) {
  chartRef.value?.scrollToFeature(index)
}

function highlightFeature(index: number) {
  // 滚动到特征点位置并高亮
  chartRef.value?.scrollToFeature(index)
}

function handleJumpToFeature(type: string, index: number) {
  // 如果已经高亮同类型，则清除
  if (highlightedType.value === type) {
    highlightedType.value = null
    currentHighlightIndex.value = null
    tooltipVisible.value = false
    chartRef.value?.clearHighlight()
    emit('clearHighlight')
  } else {
    // 高亮新类型
    highlightedType.value = type
    currentHighlightIndex.value = index
    if (chartRef.value) {
      chartRef.value.scrollToFeature(index)
    }
    // 高亮后自动显示 tooltip
    const feature = props.features.find(f => f.index === index)
    if (feature) {
      hoveredFeature.value = feature
      // 使用图表区域的位置作为 tooltip 位置
      const chartArea = document.querySelector('.chart-area')
      if (chartArea) {
        const rect = chartArea.getBoundingClientRect()
        tooltipPosition.value = { x: rect.right - 300, y: rect.top + 100 }
      }
      tooltipVisible.value = true
    }
  }
}

function handleClearHighlight() {
  highlightedType.value = null
  currentHighlightIndex.value = null
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
  emit('clearHighlight')
}

function clearHighlight() {
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
}

function handleChartMouseMove(event: MouseEvent) {
  // 当有高亮时，鼠标在图表上移动可以更新 tooltip 位置
  if (currentHighlightIndex.value !== null) {
    const feature = props.features.find(f => f.index === currentHighlightIndex.value)
    if (feature) {
      hoveredFeature.value = feature
      tooltipPosition.value = { x: event.clientX, y: event.clientY }
      // 如果 tooltip 被隐藏了，重新显示
      if (!tooltipVisible.value) {
        tooltipVisible.value = true
      }
    }
  }
}

function handleChartMouseLeave() {
  // 不隐藏 tooltip，因为高亮状态还在
  // tooltip 只在高亮取消时才隐藏
}

const emit = defineEmits<{
  clearHighlight: []
}>()

defineExpose({
  jumpToPosition,
  scrollToFeature,
  highlightFeature,
  clearHighlight,
})

const klineData = computed(() => caseStore.currentKlines)
const difData = computed(() => macdStore.difData)
const deaData = computed(() => macdStore.deaData)
const histogramData = computed(() => macdStore.histogramData)
const features = computed(() => props.features)
const currentIndex = computed(() => animationStore.currentIndex)
const isPlaying = computed(() => animationStore.isPlaying)
const visibility = computed(() => macdStore.visibility)
const showWatermark = computed(() => macdStore.showWatermark)

const chartKlineData = computed(() => klineData.value)
const chartDifData = computed(() => difData.value)
const chartDeaData = computed(() => deaData.value)
const chartHistogramData = computed(() => histogramData.value)

const theme = computed(() => macdStore.theme)
</script>

<template>
  <div class="chart-container-wrapper">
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
        :kline-height="0"
        :macd-height="0"
        class="macd-chart"
      />
    </div>

    <!-- 特征点跳转标签栏 -->
    <FeatureJumpBar
      :features="features"
      :current-index="currentIndex"
      :highlighted-type="highlightedType"
      :on-jump="handleJumpToFeature"
      :on-clear-highlight="handleClearHighlight"
      class="feature-jump-bar"
    />

    <!-- 悬浮信息卡片: 玻璃拟态 -->
    <FeatureTooltip
      :feature="hoveredFeature"
      :visible="tooltipVisible"
      :position="tooltipPosition"
      :theme="theme"
    />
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
}

.macd-chart {
  width: 100%;
  height: 100%;
}

.feature-jump-bar {
  padding: 10px 16px 14px;
  margin: 12px 16px 0;
  background: var(--surface-container-lowest, #FFFFFF);
  border-radius: 8px;
}
</style>
