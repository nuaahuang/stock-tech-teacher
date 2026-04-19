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
import type { Feature } from '@/core/macd/types'

const macdStore = useMacdStore()
const caseStore = useCaseStore()
const animationStore = useAnimationStore()

// Refs
const chartRef = ref<InstanceType<typeof MacdChart> | null>(null)

// Props
const props = defineProps<{
  features: Feature[]
}>()

// 跳转到指定位置
function jumpToPosition(index: number) {
  chartRef.value?.scrollToPosition(index)
}

// 暴露方法
defineExpose({
  jumpToPosition,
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
    <div class="chart-area">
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
        :on-jump="jumpToPosition"
      />
    </div>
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
