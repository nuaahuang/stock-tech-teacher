<script setup lang="ts">
/**
 * MACD 左侧信息面板组件
 * 设计规范: 分析工坊 v2.0 — 无线条铁律, 表面层级嵌套, 全大写标签
 */

import { computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import { useCaseStore } from '@/stores/case.store'
import SubIndicatorToggle from './SubIndicatorToggle.vue'
import type { Feature } from '@/core/macd/types'

const macdStore = useMacdStore()
const caseStore = useCaseStore()

const props = withDefaults(defineProps<{
  features?: Feature[]
  currentIndex?: number
}>(), {
  features: () => [],
  currentIndex: -1,
})

const emit = defineEmits<{
  clearHighlight: []
}>()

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
    beginner: '#86C28A',
    elementary: '#7BA3D4',
    intermediate: '#E8A87C',
    advanced: '#D4857A',
  }
  return colors[difficulty] || '#44474E'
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

    <!-- 指标定义区: 卡片化 -->
    <section class="section card">
      <h3 class="section-title">指标</h3>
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

    <!-- 参数控制区: 卡片化 -->
    <section class="section card">
      <h3 class="section-title">参数</h3>
      <div class="params">
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.fastPeriod }}</span>
          <span class="param-name">FAST</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.slowPeriod }}</span>
          <span class="param-name">SLOW</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ macdStore.params.signalPeriod }}</span>
          <span class="param-name">SIGNAL</span>
        </div>
      </div>
    </section>

    <!-- 子指标开关区: 卡片化 -->
    <section class="section card">
      <h3 class="section-title">显示</h3>
      <SubIndicatorToggle />
    </section>

    <!-- 核心要点区: 卡片化 -->
    <section class="section card">
      <h3 class="section-title">要点</h3>
      <ul class="points">
        <li v-for="(point, index) in learningPoints" :key="index" class="point-item">
          <span class="point-num">{{ index + 1 }}</span>
          <span class="point-text">{{ point }}</span>
        </li>
      </ul>
    </section>

    <!-- 教学提示区: 卡片化 -->
    <section v-if="teachingTips.length > 0" class="section card">
      <h3 class="section-title">提示</h3>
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
/* 分析工坊 v2.0 令牌 */
.info-panel {
  --surface: #F7F9FC;
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #D1D3D6;
  --primary: #0049DB;
  --primary-container: #2962FF;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  padding: 16px;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: var(--on-surface);
  background: var(--surface-container-lowest);
  border-radius: 8px;
}

.info-panel::-webkit-scrollbar {
  width: 3px;
}
.info-panel::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  opacity: 0.2;
  border-radius: 3px;
}

/* 案例标题区 */
.case-header {
  padding-bottom: 16px;
}

.case-title {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 4px 0;
  color: var(--on-surface);
  letter-spacing: -0.02em;
  font-family: 'Inter', sans-serif;
}

.case-subtitle {
  font-size: 12px;
  color: var(--on-surface-variant);
  margin: 0 0 8px 0;
  font-family: 'Inter', sans-serif;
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
}

/* 通用区域: 无边框卡片 */
.section {
  padding: 14px;
  background: var(--surface-container-lowest);
  border-radius: 10px;
  border: none;
  box-shadow: 0 1px 3px rgba(25, 28, 30, 0.04);
}

/* 全大写标签 */
.section-title {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 12px 0;
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

/* 指标定义: 内嵌在卡片中 */
.definitions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.def-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  background: var(--surface-container-low);
  border-radius: 6px;
}

.def-key {
  font-size: 11px;
  font-weight: 700;
  min-width: 44px;
  text-align: center;
  padding: 2px 0;
  border-radius: 4px;
  font-family: 'Inter', sans-serif;
}

.def-key.dif {
  color: var(--primary-container);
  background: color-mix(in srgb, var(--primary-container) 8%, transparent);
}

.def-key.dea {
  color: #E65100;
  background: color-mix(in srgb, #E65100 8%, transparent);
}

.def-key.macd {
  color: #2E7D32;
  background: color-mix(in srgb, #2E7D32 8%, transparent);
}

.def-formula {
  font-size: 12px;
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  color: var(--on-surface-variant);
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
  background: var(--surface-container-low);
  border-radius: 6px;
}

.param-val {
  font-size: 22px;
  font-weight: 600;
  color: var(--primary);
  font-variant-numeric: tabular-nums;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.02em;
}

.param-name {
  font-size: 10px;
  color: var(--on-surface-variant);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-family: 'Inter', sans-serif;
}

/* 学习要点 */
.points {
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
  gap: 10px;
}

.point-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--primary) 8%, transparent);
  color: var(--primary);
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
  margin-top: 1px;
  font-family: 'Inter', sans-serif;
}

.point-text {
  font-size: 12px;
  line-height: 1.5;
  color: var(--on-surface);
  font-family: 'Inter', sans-serif;
}

/* 教学提示: 卡片内嵌样式 */
.tips {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tip-item {
  padding: 8px 12px;
  background: var(--surface-container-low);
  border-left: 2px solid #E8A87C;
  border-radius: 0 6px 6px 0;
}

.tip-text {
  font-size: 12px;
  line-height: 1.5;
  color: #8B6D4A;
  font-family: 'Inter', sans-serif;
}

/* 风险提示 */
.risk-notice {
  margin-top: auto;
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  background: var(--surface-container-lowest);
  border-radius: 8px;
  border: none;
  box-shadow: 0 1px 3px rgba(25, 28, 30, 0.04);
}

.risk-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: color-mix(in srgb, #9E3500 12%, transparent);
  color: #9E3500;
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
  color: #9E3500;
  margin: 0;
  font-family: 'Inter', sans-serif;
}

.risk-desc {
  font-size: 11px;
  color: var(--on-surface-variant);
  margin: 3px 0 0 0;
  line-height: 1.4;
  font-family: 'Inter', sans-serif;
}
</style>
