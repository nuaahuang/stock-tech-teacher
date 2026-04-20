<script setup lang="ts">
/**
 * 通用指标页面框架
 * 整合 InfoPanel、ChartContainer、CaseLibrary
 * 设计规范: 分析工坊 v2.0 — 冷峻临床光谱 + 无线条铁律
 */

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useIndicatorStore } from '@/stores/indicator.store'
import InfoPanel from './InfoPanel.vue'
import ChartContainer from './ChartContainer.vue'
import CaseLibrary from './CaseLibrary.vue'
import type { IndicatorConfig } from './types'

const props = defineProps<{
  config: IndicatorConfig
  initialCaseId?: string
}>()

const indicatorStore = useIndicatorStore()
const chartContainerRef = ref<InstanceType<typeof ChartContainer> | null>(null)
const highlightIndex = ref<number | null>(null)
const isMobile = ref(window.innerWidth < 768)

// 计算属性
const isLoading = computed(() => indicatorStore.isLoading)
const error = computed(() => indicatorStore.error)
const currentCaseId = computed(() => indicatorStore.currentCaseId)
const features = computed(() => indicatorStore.features)
const chartData = computed(() => indicatorStore.chartData)

// 监听窗口大小变化
function handleResize() {
  isMobile.value = window.innerWidth < 768
}

// 选择案例
async function handleSelectCase(caseId: string) {
  handleClearHighlight()
  await indicatorStore.loadCase(caseId)
}

// 分类筛选变化
function handleCategoryChange(category: string | null) {
  indicatorStore.setCategoryFilter(category)
}

// 难度筛选变化
function handleDifficultyChange(difficulty: string | null) {
  indicatorStore.setDifficultyFilter(difficulty)
}

// 跳转到特征点
function handleJumpToFeature(index: number) {
  highlightIndex.value = index
  chartContainerRef.value?.scrollToFeature(index)
}

// 清除高亮
function handleClearHighlight() {
  highlightIndex.value = null
  chartContainerRef.value?.clearHighlight()
}

// 初始化
onMounted(async () => {
  window.addEventListener('resize', handleResize)
  await indicatorStore.initialize(props.config, props.initialCaseId)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  // 不在这里 reset store，因为 MA/EMA 共用同一个 indicatorStore
  // 切换时新页面 onMounted 可能在旧页面 onUnmounted 之前执行
  // initialize() 内部会重新设置所有状态
})
</script>

<template>
  <div class="indicator-page">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner" />
      <p class="loading-text">加载教学案例...</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-message">
      <div class="error-icon">!</div>
      <p>{{ error }}</p>
      <button class="error-retry-btn" @click="indicatorStore.loadFirstCase()">重试</button>
    </div>

    <!-- 主内容 -->
    <template v-if="!isLoading && !error">
      <!-- 桌面端布局 -->
      <div v-if="!isMobile" class="main-layout">
        <!-- 上: 图表区 + 侧边栏 -->
        <div class="top-row">
          <!-- 图表区域 -->
          <div class="chart-zone">
            <ChartContainer
              ref="chartContainerRef"
              :config="config"
              :klines="chartData.klines"
              :indicator-data="chartData.indicatorData"
              :features="features"
              :highlight-index="highlightIndex"
              :visibility="indicatorStore.visibility"
              @clear-highlight="handleClearHighlight"
            />
          </div>

          <!-- 侧边信息面板 -->
          <aside class="info-panel">
            <InfoPanel
              :config="config.infoPanel"
              :current-case="indicatorStore.currentCase"
              :params="indicatorStore.params"
              :visibility="indicatorStore.visibility"
              @update:params="indicatorStore.updateParams"
              @update:visibility="indicatorStore.updateVisibility"
            />
          </aside>
        </div>

        <!-- 下: 案例库全宽 -->
        <div class="case-zone">
          <CaseLibrary
            :case-list="indicatorStore.filteredCaseList"
            :current-case-id="currentCaseId"
            :category="indicatorStore.categoryFilter"
            :difficulty="indicatorStore.difficultyFilter"
            :categories="config.categories"
            :difficulties="config.difficulties"
            @select-case="handleSelectCase"
            @change-category="handleCategoryChange"
            @change-difficulty="handleDifficultyChange"
          />
        </div>
      </div>

      <!-- 移动端布局 -->
      <div v-else class="mobile-layout">
        <div class="mobile-top-row">
          <!-- 图表区域 -->
          <div class="mobile-chart">
            <ChartContainer
              ref="chartContainerRef"
              :config="config"
              :klines="chartData.klines"
              :indicator-data="chartData.indicatorData"
              :features="features"
              :highlight-index="highlightIndex"
              :visibility="indicatorStore.visibility"
              @clear-highlight="handleClearHighlight"
            />
          </div>
          <!-- 侧边信息面板 -->
          <aside class="mobile-info-panel">
            <InfoPanel
              :config="config.infoPanel"
              :current-case="indicatorStore.currentCase"
              :params="indicatorStore.params"
              :visibility="indicatorStore.visibility"
              @update:params="indicatorStore.updateParams"
              @update:visibility="indicatorStore.updateVisibility"
            />
          </aside>
        </div>
        <div class="mobile-case-library">
          <CaseLibrary
            :case-list="indicatorStore.filteredCaseList"
            :current-case-id="currentCaseId"
            :category="indicatorStore.categoryFilter"
            :difficulty="indicatorStore.difficultyFilter"
            :categories="config.categories"
            :difficulties="config.difficulties"
            @select-case="handleSelectCase"
            @change-category="handleCategoryChange"
            @change-difficulty="handleDifficultyChange"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* 分析工坊 v2.0 色彩令牌 */
.indicator-page {
  --surface: #F7F9FC;
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #D1D3D6;
  --primary: #0049DB;
  --primary-container: #2962FF;
  --on-primary: #FFFFFF;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--surface);
}

/* 桌面端布局 */
.main-layout {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.top-row {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  gap: 0;
}

.chart-zone {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
}

.chart-zone > * {
  height: 100%;
}

.info-panel {
  width: 300px;
  min-width: 280px;
  max-width: 340px;
  flex-shrink: 0;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--surface);
  padding: 16px 0 0 0;
}

.info-panel > * {
  background: var(--surface-container-lowest);
  border-radius: 8px;
  margin: 0 12px;
}

.info-panel::-webkit-scrollbar {
  width: 4px;
}
.info-panel::-webkit-scrollbar-track {
  background: transparent;
}
.info-panel::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  opacity: 0.2;
  border-radius: 4px;
}

.case-zone {
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface);
  padding: 0 var(--spacing-md, 16px);
}

.case-zone > * {
  background: var(--surface-container-lowest);
  border-radius: 8px;
  margin-top: 12px;
}

.case-zone::-webkit-scrollbar {
  width: 4px;
}
.case-zone::-webkit-scrollbar-track {
  background: transparent;
}
.case-zone::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  opacity: 0.2;
  border-radius: 4px;
}

/* 移动端布局 */
.mobile-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.mobile-top-row {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.mobile-chart {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.mobile-info-panel {
  width: 260px;
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface-container-low);
}

.mobile-case-library {
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface-container-low);
}

/* 加载状态 */
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  background: var(--surface);
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 2px solid var(--surface-container-high);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 13px;
  color: var(--on-surface-variant);
  letter-spacing: 0.02em;
  font-family: 'Inter', sans-serif;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 错误提示 */
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  background: var(--surface);
  color: #D32F2F;
}

.error-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(211, 47, 47, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
}

.error-retry-btn {
  padding: 8px 20px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--primary), var(--primary-container));
  color: var(--on-primary);
  cursor: pointer;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  border: none;
  transition: all 0.2s;
}

.error-retry-btn:hover {
  opacity: 0.9;
  box-shadow: 0 4px 16px rgba(0, 73, 219, 0.25);
}
</style>
