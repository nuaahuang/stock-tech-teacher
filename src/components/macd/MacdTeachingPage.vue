<script setup lang="ts">
/**
 * MACD 教学页面主组件
 * 整合信息面板、图表容器、播放控制和案例库
 */

import { ref, computed, onMounted, watch } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useAnimationStore } from '@/stores/animation.store'
import { useCaseStore } from '@/stores/case.store'
import MacdInfoPanel from './MacdInfoPanel.vue'
import MacdChartContainer from './MacdChartContainer.vue'
import PlayControl from './PlayControl.vue'
import CaseLibrary from './CaseLibrary.vue'
import type { CaseCategory, Difficulty } from '@/core/macd/types'

const macdStore = useMacdStore()
const animationStore = useAnimationStore()
const caseStore = useCaseStore()

// 状态
const showCaseLibrary = ref(false)
const isMobile = ref(window.innerWidth < 768)
const isTablet = ref(window.innerWidth >= 768 && window.innerWidth < 1200)

// 计算属性
const isLoading = computed(() => caseStore.isLoading)
const error = computed(() => caseStore.error)
const hasCase = computed(() => caseStore.hasCurrentCase)
const currentCaseId = computed(() => caseStore.currentCaseId)

// 监听窗口大小变化
function handleResize() {
  isMobile.value = window.innerWidth < 768
  isTablet.value = window.innerWidth >= 768 && window.innerWidth < 1200
}

// 切换案例库显示
function toggleCaseLibrary() {
  showCaseLibrary.value = !showCaseLibrary.value
}

// 选择案例
async function handleSelectCase(caseId: string) {
  showCaseLibrary.value = false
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
  <div class="macd-teaching-page" :class="{ mobile: isMobile, tablet: isTablet }">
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
          <!-- 案例切换按钮 -->
          <div class="case-header">
            <button class="case-library-btn" @click="toggleCaseLibrary">
              <span class="btn-icon i-carbon-notebook" />
              <span class="btn-text">{{ showCaseLibrary ? '返回教学' : '案例库' }}</span>
              <span class="btn-count">{{ caseStore.caseList.length }}</span>
            </button>
            <span v-if="caseStore.currentCaseName" class="current-case-name">
              {{ caseStore.currentCaseName }}
            </span>
          </div>

          <!-- 案例库视图 -->
          <Transition name="slide">
            <div v-if="showCaseLibrary" class="case-library-view">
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
          </Transition>

          <!-- 图表视图 -->
          <Transition name="slide">
            <div v-if="!showCaseLibrary" class="chart-view">
              <!-- 图表容器 -->
              <div class="chart-container">
                <MacdChartContainer />
              </div>

              <!-- 播放控制面板 -->
              <div class="control-panel">
                <PlayControl />
              </div>
            </div>
          </Transition>
        </main>
      </div>

      <!-- 移动端布局 -->
      <div v-else class="mobile-layout">
        <!-- 顶部信息 -->
        <header class="mobile-header">
          <h1>MACD 教学</h1>
          <button class="case-library-btn mobile" @click="toggleCaseLibrary">
            <span class="btn-icon i-carbon-notebook" />
            <span class="btn-text">{{ showCaseLibrary ? '返回' : '案例库' }}</span>
          </button>
        </header>

        <!-- 案例库视图 -->
        <div v-if="showCaseLibrary" class="mobile-case-library">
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

        <!-- 图表视图 -->
        <template v-else>
          <!-- 图表区域 -->
          <div class="mobile-chart">
            <MacdChartContainer />
          </div>

          <!-- 播放控制 -->
          <div class="mobile-control">
            <PlayControl />
          </div>

          <!-- 底部信息 -->
          <footer class="mobile-footer">
            <button class="toggle-info-btn">显示说明</button>
          </footer>
        </template>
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
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chart-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.control-panel {
  flex-shrink: 0;
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 移动端布局 */
.mobile-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.mobile-header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.mobile-header h1 {
  margin: 0;
  font-size: 16px;
}

.mobile-chart {
  flex: 1;
  min-height: 300px;
  overflow: hidden;
}

.mobile-control {
  flex-shrink: 0;
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.mobile-footer {
  flex-shrink: 0;
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.toggle-info-btn {
  width: 100%;
  padding: 8px;
  border: none;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  cursor: pointer;
}

/* 案例切换按钮 */
.case-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.case-library-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 13px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.case-library-btn:hover {
  background: rgba(33, 150, 243, 0.1);
  border-color: rgba(33, 150, 243, 0.4);
}

.case-library-btn .btn-icon {
  font-size: 16px;
  color: #2196F3;
}

.case-library-btn .btn-count {
  padding: 2px 6px;
  font-size: 11px;
  border-radius: 10px;
  background: rgba(33, 150, 243, 0.2);
  color: #2196F3;
}

.case-library-btn.mobile {
  padding: 6px 10px;
}

.case-library-btn.mobile .btn-text {
  display: inline;
}

.current-case-name {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

/* 案例库视图 */
.case-library-view {
  flex: 1;
  overflow: hidden;
}

.chart-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mobile-case-library {
  flex: 1;
  overflow: hidden;
}

/* 过渡动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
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
  border: 3px solid rgba(255, 255, 255, 0.1);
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
