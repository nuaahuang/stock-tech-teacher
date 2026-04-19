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

const chartRef = ref<InstanceType<typeof MacdChart> | null>(null)

const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)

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

function highlightFeature(index: number, color?: string) {
  chartRef.value?.highlightFeature(index, color)
}

function clearHighlight() {
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
}

function handleJump(index: number) {
  emit('jumpToFeature', index)
}

function handleClearHighlight() {
  emit('clearHighlight')
}

function showTooltip(feature: Feature, event: MouseEvent) {
  hoveredFeature.value = feature
  tooltipPosition.value = { x: event.clientX, y: event.clientY }
  tooltipVisible.value = true
}

function hideTooltip() {
  tooltipVisible.value = false
  hoveredFeature.value = null
}

function handleChartMouseMove(event: MouseEvent) {
  if (props.highlightIndex === null || props.highlightIndex === undefined) {
    hideTooltip()
    return
  }
  const feature = props.features.find(f => f.index === props.highlightIndex)
  if (feature) {
    showTooltip(feature, event)
  }
}

function handleChartMouseLeave() {
  hideTooltip()
}

function handleBarMouseEnter(event: MouseEvent) {
  const button = event.target as HTMLElement
  const featureId = button.dataset.featureId
  if (featureId) {
    const feature = props.features.find(f => f.id === featureId)
    if (feature) {
      showTooltip(feature, event)
    }
  }
}

const emit = defineEmits<{
  jumpToFeature: [index: number]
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
        :kline-height="300"
        :macd-height="150"
        class="macd-chart"
      />
    </div>

    <!-- 特征标签栏 -->
    <div class="feature-bar-area">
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
.chart-container-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 0;
}

.chart-area {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.macd-chart {
  width: 100%;
  height: 100%;
}

.feature-bar-area {
  flex-shrink: 0;
  border-top: 1px solid rgba(48, 54, 61, 0.6);
}
</style>
