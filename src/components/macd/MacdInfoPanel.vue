<script setup lang="ts">
/**
 * MACD 左侧信息面板组件
 * 显示指标定义、参数控制、子指标开关和核心要点
 */

import { computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import SubIndicatorToggle from './SubIndicatorToggle.vue'

const macdStore = useMacdStore()
const caseStore = useCaseStore()

// 当前案例信息
const currentCase = computed(() => caseStore.currentCase)

// 主题
const isDark = computed(() => macdStore.theme === 'dark')

/**
 * 学习要点列表
 */
const learningPoints = computed(() => {
  return currentCase.value?.learningPoints ?? []
})

/**
 * 教学提示列表
 */
const teachingTips = computed(() => {
  return currentCase.value?.teachingTips ?? []
})

/**
 * 获取难度标签
 */
function getDifficultyLabel(difficulty: string): string {
  const labels: Record<string, string> = {
    beginner: '入门',
    elementary: '初级',
    intermediate: '中级',
    advanced: '高级',
  }
  return labels[difficulty] || difficulty
}

/**
 * 获取难度颜色
 */
function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    beginner: '#4CAF50',
    elementary: '#2196F3',
    intermediate: '#FF9800',
    advanced: '#F44336',
  }
  return colors[difficulty] || '#888888'
}
</script>

<template>
  <div class="macd-info-panel" :class="{ dark: isDark, light: !isDark }">
    <!-- 案例标题区 -->
    <div class="case-header">
      <h2 class="case-title">{{ currentCase?.name || 'MACD 指标教学' }}</h2>
      <p class="case-subtitle">{{ currentCase?.nameEn || 'MACD Indicator Teaching' }}</p>
      <div v-if="currentCase" class="case-badges">
        <span
          class="difficulty-badge"
          :style="{ backgroundColor: getDifficultyColor(currentCase.difficulty) }"
        >
          {{ getDifficultyLabel(currentCase.difficulty) }}
        </span>
        <span class="category-badge">{{ currentCase.category }}</span>
      </div>
    </div>

    <!-- 指标定义区 -->
    <section class="section">
      <h3 class="section-title">指标定义</h3>
      <div class="indicator-definitions">
        <div class="definition-item">
          <span class="def-label">DIF</span>
          <span class="def-value">快线 = EMA(close, 12) - EMA(close, 26)</span>
        </div>
        <div class="definition-item">
          <span class="def-label">DEA</span>
          <span class="def-value">慢线 = EMA(DIF, 9)</span>
        </div>
        <div class="definition-item">
          <span class="def-label">MACD</span>
          <span class="def-value">柱 = (DIF - DEA) × 2</span>
        </div>
      </div>
    </section>

    <!-- 参数控制区 -->
    <section class="section">
      <h3 class="section-title">参数设置</h3>
      <div class="param-controls">
        <div class="param-item">
          <label class="param-label">快速EMA</label>
          <div class="param-value">{{ macdStore.params.fastPeriod }}</div>
        </div>
        <div class="param-item">
          <label class="param-label">慢速EMA</label>
          <div class="param-value">{{ macdStore.params.slowPeriod }}</div>
        </div>
        <div class="param-item">
          <label class="param-label">信号周期</label>
          <div class="param-value">{{ macdStore.params.signalPeriod }}</div>
        </div>
      </div>
      <p class="param-hint">参数已在数据生成时固定，教学演示使用标准参数</p>
    </section>

    <!-- 子指标开关区 -->
    <section class="section">
      <h3 class="section-title">显示控制</h3>
      <SubIndicatorToggle />
    </section>

    <!-- 核心要点区 -->
    <section class="section">
      <h3 class="section-title">学习要点</h3>
      <ul class="learning-points">
        <li v-for="(point, index) in learningPoints" :key="index" class="point-item">
          <span class="point-number">{{ index + 1 }}</span>
          <span class="point-text">{{ point }}</span>
        </li>
      </ul>
    </section>

    <!-- 教学提示区 -->
    <section class="section">
      <h3 class="section-title">教学提示</h3>
      <ul class="teaching-tips">
        <li v-for="(tip, index) in teachingTips" :key="index" class="tip-item">
          <span class="tip-icon">💡</span>
          <span class="tip-text">{{ tip }}</span>
        </li>
      </ul>
    </section>

    <!-- 风险提示 -->
    <div class="risk-disclaimer">
      <p>⚠️ 投资有风险，入市需谨慎</p>
      <p class="disclaimer-text">{{ currentCase?.tradingAdvice || '本教学案例仅供学习研究，不构成任何投资建议。' }}</p>
    </div>
  </div>
</template>

<style scoped>
.macd-info-panel {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.macd-info-panel.dark {
  background: #1a1a2e;
  color: #e0e0e0;
}

.macd-info-panel.light {
  background: #ffffff;
  color: #333333;
}

/* 案例标题区 */
.case-header {
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.case-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.case-subtitle {
  font-size: 14px;
  opacity: 0.7;
  margin: 0 0 12px 0;
}

.case-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.difficulty-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
}

.category-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.1);
}

/* 通用区域样式 */
.section {
  padding: 12px 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: #2196F3;
}

/* 指标定义 */
.indicator-definitions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.definition-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.def-label {
  font-weight: 600;
  min-width: 50px;
  color: #2962FF;
}

.def-value {
  font-size: 12px;
  opacity: 0.8;
  font-family: monospace;
}

/* 参数控制 */
.param-controls {
  display: flex;
  gap: 16px;
}

.param-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.param-label {
  font-size: 11px;
  opacity: 0.7;
}

.param-value {
  font-size: 18px;
  font-weight: 600;
  color: #FF6D00;
}

.param-hint {
  font-size: 11px;
  opacity: 0.5;
  margin-top: 8px;
  font-style: italic;
}

/* 学习要点 */
.learning-points {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.point-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.point-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2196F3;
  color: white;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}

.point-text {
  font-size: 13px;
  line-height: 1.4;
}

/* 教学提示 */
.teaching-tips {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  opacity: 0.8;
}

.tip-icon {
  flex-shrink: 0;
}

.tip-text {
  line-height: 1.4;
}

/* 风险提示 */
.risk-disclaimer {
  margin-top: auto;
  padding: 12px;
  background: rgba(255, 152, 0, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 152, 0, 0.3);
}

.risk-disclaimer p {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
}

.disclaimer-text {
  font-weight: 400 !important;
  opacity: 0.8;
  margin-top: 4px !important;
  font-size: 11px !important;
}
</style>
