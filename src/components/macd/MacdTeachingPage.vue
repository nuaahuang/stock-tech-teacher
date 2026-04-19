<script setup lang="ts">
/**
 * MACD 教学页面主组件
 * 整合信息面板、图表容器和案例库
 * 设计规范: 分析工坊 v2.0 — 冷峻临床光谱 + 无线条铁律
 */

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCaseStore } from '@/stores/case.store'
import { useAnimationStore } from '@/stores/animation.store'
import MacdInfoPanel from './MacdInfoPanel.vue'
import MacdChartContainer from './MacdChartContainer.vue'
import CaseLibrary from './CaseLibrary.vue'
import type { CaseCategory, Difficulty, Feature } from '@/core/macd/types'

const caseStore = useCaseStore()
const animationStore = useAnimationStore()

// 状态
const isMobile = ref(window.innerWidth < 768)
const chartContainerRef = ref<InstanceType<typeof MacdChartContainer> | null>(null)
const highlightIndex = ref<number | null>(null)

// 计算属性
const isLoading = computed(() => caseStore.isLoading)
const error = computed(() => caseStore.error)
const currentCaseId = computed(() => caseStore.currentCaseId)
const features = computed<Feature[]>(() => caseStore.currentFeatures)

// 监听窗口大小变化
function handleResize() {
  isMobile.value = window.innerWidth < 768
}

// 选择案例
async function handleSelectCase(caseId: string) {
  handleClearHighlight()
  await caseStore.loadCase(caseId)
}

// 分类筛选变化
function handleCategoryChange(category: CaseCategory | null) {
  caseStore.setCategoryFilter(category)
}

// 难度筛选变化
function handleDifficultyChange(difficulty: Difficulty | null) {
  caseStore.setDifficultyFilter(difficulty)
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
  if (!caseStore.hasCurrentCase) {
    await caseStore.loadFirstCase()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="macd-teaching-page">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner" />
      <p class="loading-text">加载教学案例...</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-message">
      <div class="error-icon">!</div>
      <p>{{ error }}</p>
      <button class="error-retry-btn" @click="caseStore.loadFirstCase()">重试</button>
    </div>

    <!-- 主内容 -->
    <template v-if="!isLoading && !error">
      <!-- 桌面端布局: 上: 图表 + 侧边栏并排 | 下: 案例库全宽 -->
      <div v-if="!isMobile" class="main-layout">
        <!-- 上: 图表区 + 侧边栏 -->
        <div class="top-row">
          <!-- 图表区域 -->
          <div class="chart-zone">
            <MacdChartContainer
              ref="chartContainerRef"
              :features="features"
              :highlight-index="highlightIndex"
              @clear-highlight="handleClearHighlight"
            />
          </div>

          <!-- 侧边信息面板 -->
          <aside class="info-panel">
            <MacdInfoPanel
              :features="features"
              :current-index="animationStore.currentIndex"
              @clear-highlight="handleClearHighlight"
            />
          </aside>
        </div>

        <!-- 下: 案例库全宽 -->
        <div class="case-zone">
          <CaseLibrary
            :case-list="caseStore.filteredCaseList"
            :current-case-id="currentCaseId"
            :category="caseStore.categoryFilter"
            :difficulty="caseStore.difficultyFilter"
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
            <MacdChartContainer
              ref="chartContainerRef"
              :features="features"
              :highlight-index="highlightIndex"
              @clear-highlight="handleClearHighlight"
            />
          </div>
          <!-- 侧边信息面板 -->
          <aside class="mobile-info-panel">
            <MacdInfoPanel
              :features="features"
              :current-index="-1"
              @jump-to-feature="handleJumpToFeature"
              @clear-highlight="handleClearHighlight"
            />
          </aside>
        </div>
        <div class="mobile-case-library">
          <CaseLibrary
            :case-list="caseStore.filteredCaseList"
            :current-case-id="currentCaseId"
            :category="caseStore.categoryFilter"
            :difficulty="caseStore.difficultyFilter"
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
.macd-teaching-page {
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
  --tertiary-warn: #9E3500;
  --tertiary-success: #2E7D32;

  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--surface);
}

/* 桌面端布局: 上: 图表+侧边栏并排 | 下: 案例库全宽 */
.main-layout {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* 上排: 图表区 + 侧边栏, 图表占主导 */
.top-row {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  gap: 0;
}

/* 图表区域: 占主要空间, 留足够高度给图表 */
.chart-zone {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
}

.chart-zone > * {
  height: 100%;
}

/* 侧边信息面板: 白色卡片风格, 与图表区对齐 */
.info-panel {
  width: 300px;
  min-width: 280px;
  max-width: 340px;
  flex-shrink: 0;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--surface);
  padding: 16px 0 0 0;
  /* 无线条铁律: 无border-left, 用色调偏移 */
}

.info-panel :deep(> *) {
  background: var(--surface-container-lowest, #FFFFFF);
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

/* 案例库区域: 白色卡片风格, 与图表区统一 */
.case-zone {
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface);
  padding: 0 var(--spacing-md, 16px);
}

.case-zone :deep(> *) {
  background: var(--surface-container-lowest, #FFFFFF);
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

/* 移动端布局: 图表+侧边栏上下叠放 | 案例库 */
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
