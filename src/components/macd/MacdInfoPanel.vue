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

const currentCase = computed(() => caseStore.currentCase)
const learningPoints = computed(() => currentCase.value?.learningPoints ?? [])
const teachingTips = computed(() => currentCase.value?.teachingTips ?? [])

function getDifficultyLabel(difficulty: string): string {
  const labels: Record<string, string> = {
    beginner: '入门',
    elementary: '初级',
    intermediate: '中级',
    advanced: '高级',
  }
  return labels[difficulty] || difficulty
}

function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    beginner: '#3fb950',
    elementary: '#58a6ff',
    intermediate: '#d29922',
    advanced: '#f85149',
  }
  return colors[difficulty] || '#8b949e'
}
</script>

<template>
  <div class="info-panel">
    <!-- 案例标题区 -->
    <div class="case-header">
      <h2 class="case-title">{{ currentCase?.name || 'MACD 指标教学' }}</h2>
      <p class="case-subtitle">{{ currentCase?.nameEn || 'MACD Indicator Teaching' }}</p>
      <div v-if="currentCase" class="case-badges">
        <span
          class="difficulty-badge"
          :style="{ '--badge-color': getDifficultyColor(currentCase.difficulty) }"
        >
          {{ getDifficultyLabel(currentCase.difficulty) }}
        </span>
      </div>
    </div>

    <!-- 指标定义区 -->
    <section class="section">
      <h3 class="section-title">指标定义</h3>
      <div class="definitions">
        <div class="def-row">
          <span class="def-key dif">DIF</span>
          <span class="def-formula">EMA(12) - EMA(26)</span>
        </div>
        <div class="def-row">
          <span class="def-key dea">DEA</span>
          <span class="def-formula">EMA(DIF, 9)</span>
        </div>
        <div class="def-row">
          <span class="def-key macd">MACD</span>
          <span class="def-formula">(DIF - DEA) × 2</span>
        </div>
      </div>
    </section>

    <!-- 参数控制区 -->
    <section class="section">
      <h3 class="section-title">参数设置</h3>
      <div class="params">
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.fastPeriod }}</span>
          <span class="param-name">快线</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.slowPeriod }}</span>
          <span class="param-name">慢线</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.signalPeriod }}</span>
          <span class="param-name">信号</span>
        </div>
      </div>
    </section>

    <!-- 子指标开关区 -->
    <section class="section">
      <h3 class="section-title">显示控制</h3>
      <SubIndicatorToggle />
    </section>

    <!-- 核心要点区 -->
    <section class="section">
      <h3 class="section-title">学习要点</h3>
      <ul class="points">
        <li v-for="(point, index) in learningPoints" :key="index" class="point-item">
          <span class="point-num">{{ index + 1 }}</span>
          <span class="point-text">{{ point }}</span>
        </li>
      </ul>
    </section>

    <!-- 教学提示区 -->
    <section v-if="teachingTips.length > 0" class="section">
      <h3 class="section-title">教学提示</h3>
      <ul class="tips">
        <li v-for="(tip, index) in teachingTips" :key="index" class="tip-item">
          <span class="tip-text">{{ tip }}</span>
        </li>
      </ul>
    </section>

    <!-- 风险提示 -->
    <div class="risk-notice">
      <div class="risk-icon">!</div>
      <div class="risk-content">
        <p class="risk-title">投资有风险，入市需谨慎</p>
        <p class="risk-desc">{{ currentCase?.tradingAdvice || '本教学案例仅供学习研究，不构成任何投资建议。' }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.info-panel {
  padding: 20px 16px;
  height: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #c9d1d9;
}

.info-panel::-webkit-scrollbar {
  width: 3px;
}
.info-panel::-webkit-scrollbar-thumb {
  background: rgba(88, 166, 255, 0.15);
  border-radius: 3px;
}

/* 案例标题区 */
.case-header {
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(48, 54, 61, 0.6);
}

.case-title {
  font-size: 17px;
  font-weight: 600;
  margin: 0 0 3px 0;
  color: #e6edf3;
  letter-spacing: -0.01em;
}

.case-subtitle {
  font-size: 12px;
  color: #8b949e;
  margin: 0 0 10px 0;
}

.case-badges {
  display: flex;
  gap: 6px;
}

.difficulty-badge {
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  color: var(--badge-color);
  background: color-mix(in srgb, var(--badge-color) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--badge-color) 25%, transparent);
}

/* 通用区域 */
.section {
  padding: 0;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 10px 0;
  color: #8b949e;
}

/* 指标定义 */
.definitions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.def-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  background: rgba(22, 27, 34, 0.8);
  border-radius: 6px;
  border: 1px solid rgba(48, 54, 61, 0.4);
}

.def-key {
  font-size: 11px;
  font-weight: 700;
  min-width: 40px;
  text-align: center;
  padding: 2px 0;
  border-radius: 3px;
}

.def-key.dif {
  color: #58a6ff;
  background: rgba(88, 166, 255, 0.1);
}

.def-key.dea {
  color: #f0883e;
  background: rgba(240, 136, 62, 0.1);
}

.def-key.macd {
  color: #3fb950;
  background: rgba(63, 185, 80, 0.1);
}

.def-formula {
  font-size: 12px;
  font-family: 'SF Mono', 'Cascadia Code', monospace;
  color: #8b949e;
}

/* 参数控制 */
.params {
  display: flex;
  gap: 8px;
}

.param-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 8px;
  background: rgba(22, 27, 34, 0.8);
  border: 1px solid rgba(48, 54, 61, 0.4);
  border-radius: 8px;
}

.param-val {
  font-size: 20px;
  font-weight: 700;
  color: #58a6ff;
  font-variant-numeric: tabular-nums;
}

.param-name {
  font-size: 10px;
  color: #8b949e;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* 学习要点 */
.points {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.point-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.point-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background: rgba(88, 166, 255, 0.12);
  color: #58a6ff;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
  margin-top: 1px;
}

.point-text {
  font-size: 12px;
  line-height: 1.5;
  color: #c9d1d9;
}

/* 教学提示 */
.tips {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tip-item {
  padding: 6px 10px;
  background: rgba(210, 153, 34, 0.06);
  border-left: 2px solid rgba(210, 153, 34, 0.4);
  border-radius: 0 6px 6px 0;
}

.tip-text {
  font-size: 12px;
  line-height: 1.5;
  color: #d29922;
}

/* 风险提示 */
.risk-notice {
  margin-top: auto;
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(248, 81, 73, 0.06);
  border: 1px solid rgba(248, 81, 73, 0.15);
  border-radius: 8px;
}

.risk-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(248, 81, 73, 0.2);
  color: #f85149;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.risk-title {
  font-size: 12px;
  font-weight: 600;
  color: #f85149;
  margin: 0;
}

.risk-desc {
  font-size: 11px;
  color: #8b949e;
  margin: 3px 0 0 0;
  line-height: 1.4;
}
</style>
