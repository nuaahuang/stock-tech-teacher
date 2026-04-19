<script setup lang="ts">
/**
 * MACD 右侧图表容器组件
 * 整合 K 线图表、MACD 指标图表和特征说明卡片
 */

import { ref, computed, watch, onMounted } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import { useAnimationStore } from '@/stores/animation.store'
import MacdChart from '@/components/charts/MacdChart.vue'
import FeatureCards from './FeatureCards.vue'

const macdStore = useMacdStore()
const caseStore = useCaseStore()
const animationStore = useAnimationStore()

// Refs
const chartRef = ref<InstanceType<typeof MacdChart> | null>(null)

// 计算属性
const klineData = computed(() => caseStore.currentKlines)
const difData = computed(() => macdStore.difData)
const deaData = computed(() => macdStore.deaData)
const histogramData = computed(() => macdStore.histogramData)
const features = computed(() => caseStore.currentFeatures)
const currentIndex = computed(() => animationStore.currentIndex)
const isDark = computed(() => macdStore.theme === 'dark')
const visibility = computed(() => macdStore.visibility)
const showWatermark = computed(() => macdStore.showWatermark)

// 当前播放位置的 K 线数据（用于动画）
const currentKlineData = computed(() => {
  if (klineData.value.length === 0) return []
  return klineData.value.slice(0, currentIndex.value + 1)
})

// 当前播放位置的 MACD 数据
const currentMacdData = computed(() => {
  if (difData.value.length === 0) return { dif: [], dea: [], histogram: [] }
  return {
    dif: difData.value.slice(0, currentIndex.value + 1),
    dea: deaData.value.slice(0, currentIndex.value + 1),
    histogram: histogramData.value.slice(0, currentIndex.value + 1),
  }
})

// 主题
const theme = computed(() => macdStore.theme)

// 监听特征点变化，在关键点暂停
watch(() => currentIndex.value, (newIndex) => {
  // 检查是否到达特征点
  const feature = features.value.find(f => f.index === newIndex)
  if (feature?.autoPause && animationStore.isPlaying) {
    animationStore.pauseAtFeature(feature)
  }
})
</script>

<template>
  <div class="macd-chart-container" :class="{ dark: isDark, light: !isDark }">
    <!-- 图表区域 -->
    <div class="chart-area">
      <MacdChart
        ref="chartRef"
        :kline-data="currentKlineData"
        :dif-data="currentMacdData.dif"
        :dea-data="currentMacdData.dea"
        :histogram-data="currentMacdData.histogram"
        :features="features"
        :theme="theme"
        :visibility="visibility"
        :show-watermark="showWatermark"
        :current-index="currentIndex"
        :kline-height="300"
        :macd-height="150"
        class="macd-chart"
      />
    </div>

    <!-- 特征说明卡片区 -->
    <div class="feature-cards-area">
      <FeatureCards
        :features="features"
        :current-index="currentIndex"
        :theme="theme"
      />
    </div>

    <!-- 播放进度指示 -->
    <div class="play-progress">
      <span class="progress-text">
        {{ currentIndex + 1 }} / {{ klineData.length }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.macd-chart-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  gap: 16px;
}

.macd-chart-container.dark {
  background: #1a1a2e;
}

.macd-chart-container.light {
  background: #f5f5f5;
}

.chart-area {
  flex: 1;
  min-height: 0;
  border-radius: 8px;
  overflow: hidden;
}

.macd-chart {
  width: 100%;
  height: 100%;
}

.feature-cards-area {
  flex-shrink: 0;
  min-height: 100px;
}

.play-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
}

.progress-text {
  font-size: 12px;
  opacity: 0.6;
  font-family: monospace;
}
</style>
