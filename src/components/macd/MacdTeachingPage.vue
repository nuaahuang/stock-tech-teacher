<script setup lang="ts">
/**
 * MACD 教学页面主组件
 * 整合信息面板、图表容器和案例库
 */

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCaseStore } from '@/stores/case.store'
import MacdInfoPanel from './MacdInfoPanel.vue'
import MacdChartContainer from './MacdChartContainer.vue'
import CaseLibrary from './CaseLibrary.vue'
import type { CaseCategory, Difficulty, Feature } from '@/core/macd/types'

const caseStore = useCaseStore()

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
      <!-- 桌面端布局 -->
      <div v-if="!isMobile" class="main-layout">
        <!-- 左侧信息面板 -->
        <aside class="left-panel">
          <MacdInfoPanel />
        </aside>

        <!-- 右侧内容区 -->
        <main class="right-panel">
          <!-- 图表容器 -->
          <div class="chart-container">
            <MacdChartContainer
              ref="chartContainerRef"
              :features="features"
              :highlight-index="highlightIndex"
              @jump-to-feature="handleJumpToFeature"
              @clear-highlight="handleClearHighlight"
            />
          </div>

          <!-- 案例库区域 -->
          <div class="case-library-section">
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
        </main>
      </div>

      <!-- 移动端布局 -->
      <div v-else class="mobile-layout">
        <div class="mobile-chart">
          <MacdChartContainer
            ref="chartContainerRef"
            :features="features"
            :highlight-index="highlightIndex"
            @jump-to-feature="handleJumpToFeature"
            @clear-highlight="handleClearHighlight"
          />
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
.macd-teaching-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #0d1117;
}

/* 桌面端布局 */
.main-layout {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.left-panel {
  width: 300px;
  min-width: 280px;
  max-width: 340px;
  overflow-y: auto;
  border-right: 1px solid rgba(48, 54, 61, 0.8);
  background: #0d1117;
}

.left-panel::-webkit-scrollbar {
  width: 4px;
}
.left-panel::-webkit-scrollbar-track {
  background: transparent;
}
.left-panel::-webkit-scrollbar-thumb {
  background: rgba(88, 166, 255, 0.2);
  border-radius: 4px;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #0d1117;
}

.chart-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.case-library-section {
  flex-shrink: 0;
  border-top: 1px solid rgba(48, 54, 61, 0.8);
  background: #161b22;
}

/* 移动端布局 */
.mobile-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.mobile-chart {
  flex: 1;
  min-height: 200px;
  overflow: hidden;
}

.mobile-case-library {
  flex-shrink: 0;
  background: #161b22;
  border-top: 1px solid rgba(48, 54, 61, 0.8);
}

/* 加载状态 */
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  background: #0d1117;
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 2px solid rgba(48, 54, 61, 0.8);
  border-top-color: #58a6ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 13px;
  color: #8b949e;
  letter-spacing: 0.02em;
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
  background: #0d1117;
  color: #f85149;
}

.error-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(248, 81, 73, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
}

.error-retry-btn {
  padding: 8px 20px;
  border: 1px solid rgba(248, 81, 73, 0.4);
  border-radius: 6px;
  background: rgba(248, 81, 73, 0.1);
  color: #f85149;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.error-retry-btn:hover {
  background: rgba(248, 81, 73, 0.2);
}
</style>
