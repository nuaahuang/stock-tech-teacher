<script setup lang="ts">
/**
 * 通用信息面板组件
 * 设计规范: 分析工坊 v2.0 — 无线条铁律, 表面层级嵌套, 全大写标签
 */

import { computed } from 'vue'
import type {
  InfoPanelConfig,
  TeachingCase,
  CaseDifficulty,
} from './types'
import { DIFFICULTY_LABELS, DIFFICULTY_COLORS } from './types'

const props = defineProps<{
  config: InfoPanelConfig
  currentCase?: TeachingCase | null
  params: Record<string, number>
  visibility: Record<string, boolean>
}>()

const emit = defineEmits<{
  'update:params': [params: Record<string, number>]
  'update:visibility': [visibility: Record<string, boolean>]
}>()

// 学习要点
const learningPoints = computed(() => {
  return props.currentCase?.learningPoints ?? props.config.learningPoints ?? []
})

// 教学提示
const teachingTips = computed(() => {
  return props.currentCase?.teachingTips ?? props.config.teachingTips ?? []
})

// 难度标签
function getDifficultyLabel(difficulty: CaseDifficulty): string {
  return DIFFICULTY_LABELS[difficulty] || difficulty
}

function getDifficultyColor(difficulty: CaseDifficulty): string {
  return DIFFICULTY_COLORS[difficulty] || '#44474E'
}

// 芯片颜色映射
const CHIP_COLORS: Record<string, string> = {
  ma5: '#94A3B8',
  ma10: '#3B82F6',
  ma20: '#8B5CF6',
  ma60: '#F59E0B',
  dif: '#2962FF',
  dea: '#E65100',
  histogram: '#2E7D32',
  zeroAxis: '#44474E',
}

function getChipColor(key: string): Record<string, string> {
  return { '--dot-color': CHIP_COLORS[key] || '#44474E' }
}

function getChipLabel(key: string): string {
  return key.toUpperCase()
}
</script>

<template>
  <div class="info-panel">
    <!-- 案例标题区 -->
    <div class="case-header">
      <h2 class="case-title">{{ currentCase?.name || config.name || '指标教学' }}</h2>
      <p class="case-subtitle">{{ currentCase?.nameEn || config.nameEn || '' }}</p>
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
    <section class="section card">
      <h3 class="section-title">指标</h3>
      <div class="definitions">
        <div
          v-for="def in config.definitions"
          :key="def.key"
          class="def-row"
        >
          <span
            class="def-key"
            :style="def.color ? {
              color: def.color,
              background: `color-mix(in srgb, ${def.color} 8%, transparent)`
            } : {}"
          >
            {{ def.key }}
          </span>
          <span class="def-formula">{{ def.formula }}</span>
        </div>
      </div>
    </section>

    <!-- 参数控制区 -->
    <section v-if="Object.keys(params).length > 0" class="section card">
      <h3 class="section-title">参数</h3>
      <div class="params">
        <div
          v-for="(value, key) in params"
          :key="key"
          class="param-card"
        >
          <span class="param-val">{{ value }}</span>
          <span class="param-name">{{ config.paramLabels?.[key] || key.toUpperCase() }}</span>
        </div>
      </div>
    </section>

    <!-- 子指标开关区 -->
    <section v-if="Object.keys(visibility).length > 0" class="section card">
      <h3 class="section-title">显示</h3>
      <div class="visibility-list">
        <button
          v-for="(visible, key) in visibility"
          :key="key"
          class="visibility-chip"
          :class="{ active: visible }"
          @click="emit('update:visibility', { ...visibility, [key]: !visible })"
        >
          <span class="chip-dot" :class="{ on: visible }" :style="getChipColor(String(key))" />
          <span class="chip-label">{{ getChipLabel(String(key)) }}</span>
        </button>
      </div>
    </section>

    <!-- 核心要点区 -->
    <section class="section card">
      <h3 class="section-title">要点</h3>
      <ul class="points">
        <li v-for="(point, index) in learningPoints" :key="index" class="point-item">
          <span class="point-num">{{ index + 1 }}</span>
          <span class="point-text">{{ point }}</span>
        </li>
      </ul>
    </section>

    <!-- 教学提示区 -->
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

/* 通用区域 */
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

/* 可见性开关 - chip 样式 */
.visibility-list {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.visibility-chip {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--surface-container-low);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.visibility-chip:hover {
  background: var(--surface-container-high);
}

.visibility-chip.active {
  border-color: color-mix(in srgb, var(--primary) 20%, transparent);
  background: var(--surface-container-low);
}

.visibility-chip:focus {
  outline: none;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 30%, transparent);
}

/* 发光指示点 */
.chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--outline-variant) 30%, transparent);
  transition: all 0.15s;
}

.chip-dot.on {
  background: var(--dot-color);
  box-shadow: 0 0 6px color-mix(in srgb, var(--dot-color) 35%, transparent);
}

.chip-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

.visibility-chip.active .chip-label {
  color: var(--on-surface);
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

/* 教学提示 */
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
