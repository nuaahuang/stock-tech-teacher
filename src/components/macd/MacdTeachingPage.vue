<script setup lang="ts">
/**
 * MACD 教学页面主组件
 * 整合信息面板、图表容器和案例库
 */

import { ref, computed, onMounted } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import MacdInfoPanel from './MacdInfoPanel.vue'
import MacdChartContainer from './MacdChartContainer.vue'
import CaseLibrary from './CaseLibrary.vue'
import type { CaseCategory, Difficulty, Feature } from '@/core/macd/types'

const macdStore = useMacdStore()
const caseStore = useCaseStore()

// 状态
const isMobile = ref(window.innerWidth < 768)
const isTablet = ref(window.innerWidth >= 768 && window.innerWidth < 1200)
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
  isTablet.value = window.innerWidth >= 768 && window.innerWidth < 1200
}

// 选择案例
async function handleSelectCase(caseId: string) {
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

  // 加载第一个案例
  if (!caseStore.hasCurrentCase) {
    await caseStore.loadFirstCase()
  }
})
</script>

<template>
  <div class="macd-teaching-page">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner" />
      <p>加载中...</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-message">
      <p>{{ error }}</p>
      <button @click="caseStore.loadFirstCase()">重试</button>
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
        <!-- 图表区域 -->
        <div class="mobile-chart">
          <MacdChartContainer
            :features="features"
            :highlight-index="highlightIndex"
            @jump-to-feature="handleJumpToFeature"
            @clear-highlight="handleClearHighlight"
          />
        </div>

        <!-- 案例库区域 -->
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
}

/* 桌面端布局 */
.main-layout {
  display: flex;
  flex: 1;
  min-height: 0;
}

.left-panel {
  width: 30%;
  min-width: 280px;
  max-width: 400px;
  overflow-y: auto;
  border-right: 1px solid rgba(0, 0, 0, 0.1);
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-height: 500px;
}

.chart-container {
  flex-shrink: 0;
  overflow: hidden;
}

.case-library-section {
  flex: 1;
  min-height: 0;
  background: #f5f5f5;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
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
  background: #f5f5f5;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

/* 加载状态 */
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #2196F3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 错误提示 */
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  padding: 20px;
  text-align: center;
}

.error-message p {
  color: #F44336;
}

.error-message button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #2196F3;
  color: white;
  cursor: pointer;
}
</style>
