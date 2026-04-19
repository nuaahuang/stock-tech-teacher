<script setup lang="ts">
/**
 * 案例库组件
 * 设计规范: 分析工坊 v2.0 — surface层级嵌套, 无线条铁律, 幽灵边框
 */

import { computed } from 'vue'
import type { TeachingCaseMeta, CaseCategory, Difficulty } from '@/core/macd/types'
import { CaseCategory as CaseCategoryEnum, Difficulty as DifficultyEnum } from '@/core/macd/types'

const props = withDefaults(defineProps<{
  caseList: TeachingCaseMeta[]
  currentCaseId?: string | null
  category?: CaseCategory | null
  difficulty?: Difficulty | null
}>(), {
  currentCaseId: null,
  category: null,
  difficulty: null,
})

const emit = defineEmits<{
  selectCase: [caseId: string]
  changeCategory: [category: CaseCategory | null]
  changeDifficulty: [difficulty: Difficulty | null]
}>()

const categoryOptions = [
  { value: null as any, label: '全部' },
  { value: CaseCategoryEnum.BasicSignal, label: '基础信号' },
  { value: CaseCategoryEnum.DivergenceAnalysis, label: '背离分析' },
  { value: CaseCategoryEnum.PatternAnalysis, label: '形态分析' },
]

const difficultyOptions = [
  { value: null as any, label: '全部' },
  { value: DifficultyEnum.Beginner, label: '入门' },
  { value: DifficultyEnum.Elementary, label: '初级' },
  { value: DifficultyEnum.Intermediate, label: '中级' },
  { value: DifficultyEnum.Advanced, label: '高级' },
]

const filteredCases = computed(() => {
  let cases = props.caseList
  if (props.category) cases = cases.filter(c => c.category === props.category)
  if (props.difficulty) cases = cases.filter(c => c.difficulty === props.difficulty)
  return cases
})

function getDifficultyLabel(d: Difficulty): string {
  const labels: Record<string, string> = {
    [DifficultyEnum.Beginner]: '入门',
    [DifficultyEnum.Elementary]: '初级',
    [DifficultyEnum.Intermediate]: '中级',
    [DifficultyEnum.Advanced]: '高级',
  }
  return labels[d] || d
}

function getDifficultyColor(d: Difficulty): string {
  const colors: Record<string, string> = {
    [DifficultyEnum.Beginner]: '#86C28A',
    [DifficultyEnum.Elementary]: '#7BA3D4',
    [DifficultyEnum.Intermediate]: '#E8A87C',
    [DifficultyEnum.Advanced]: '#D4857A',
  }
  return colors[d] || '#44474E'
}

function getCategoryLabel(c: CaseCategory): string {
  const labels: Record<string, string> = {
    [CaseCategoryEnum.BasicSignal]: '基础信号',
    [CaseCategoryEnum.DivergenceAnalysis]: '背离分析',
    [CaseCategoryEnum.PatternAnalysis]: '形态分析',
  }
  return labels[c] || c
}

function handleCaseSelect(caseId: string) { emit('selectCase', caseId) }
function handleCategoryChange(category: CaseCategory | null) { emit('changeCategory', category) }
function handleDifficultyChange(difficulty: Difficulty | null) { emit('changeDifficulty', difficulty) }
</script>

<template>
  <div class="case-library">
    <!-- 标题 + 筛选栏 -->
    <div class="library-header">
      <h3 class="library-title">案例库</h3>
      <div class="filter-bar">
        <div class="filter-group">
          <button
            v-for="opt in categoryOptions"
            :key="opt.label"
            class="filter-chip"
            :class="{ active: category === opt.value }"
            @click="handleCategoryChange(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
        <div class="filter-group">
          <button
            v-for="opt in difficultyOptions"
            :key="opt.label"
            class="filter-chip"
            :class="{ active: difficulty === opt.value }"
            @click="handleDifficultyChange(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- 案例列表 -->
    <div class="case-list">
      <div
        v-for="caseItem in filteredCases"
        :key="caseItem.id"
        class="case-card"
        :class="{ active: currentCaseId === caseItem.id }"
        role="button"
        tabindex="0"
        @click="handleCaseSelect(caseItem.id)"
        @keydown.enter="handleCaseSelect(caseItem.id)"
      >
        <div class="card-top">
          <h3 class="card-name">{{ caseItem.name }}</h3>
          <span
            class="card-difficulty"
            :style="{ '--diff-color': getDifficultyColor(caseItem.difficulty) }"
          >
            {{ getDifficultyLabel(caseItem.difficulty) }}
          </span>
        </div>
        <p class="card-desc">{{ caseItem.shortDescription }}</p>
        <div class="card-meta">
          <span class="meta-tag">{{ getCategoryLabel(caseItem.category) }}</span>
          <span class="meta-stat">{{ caseItem.klineCount }} K线</span>
          <span class="meta-stat">{{ caseItem.featureCount }} 特征</span>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredCases.length === 0" class="empty-state">
      <p>没有找到匹配的案例</p>
      <button class="clear-btn" @click="() => { handleCategoryChange(null); handleDifficultyChange(null) }">清除筛选</button>
    </div>
  </div>
</template>

<style scoped>
.case-library {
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

  display: flex;
  flex-direction: column;
  padding: 12px 16px;
}

/* 标题区 */
.library-header {
  margin-bottom: 14px;
  padding-bottom: 12px;
}

.library-title {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 10px 0;
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

/* 筛选栏: chip 样式 */
.filter-bar {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  gap: 6px;
  background: var(--surface-container-high);
  padding: 3px;
  border-radius: 8px;
}

.filter-chip {
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 500;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--on-surface-variant);
  cursor: pointer;
  transition: all 0.15s;
  font-family: 'Inter', sans-serif;
}

.filter-chip:hover {
  color: var(--on-surface);
}

.filter-chip.active {
  background: var(--surface-container-lowest);
  color: var(--primary);
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

/* 案例列表: 垂直布局, 支持多行 */
.case-list {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

/* 案例卡片: 无边框, 微阴影 */
.case-card {
  display: flex;
  flex-direction: column;
  min-width: 160px;
  flex: 1 1 calc(25% - 14px);
  max-width: calc(25% - 11px);
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--surface-container-lowest);
  border: none;
  box-shadow: 0 1px 3px rgba(25, 28, 30, 0.04);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.case-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(25, 28, 30, 0.08);
}

.case-card.active {
  background: color-mix(in srgb, var(--primary) 4%, var(--surface-container-lowest));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 40%, transparent), 0 4px 12px rgba(25, 28, 30, 0.06);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.card-name {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: 'Inter', sans-serif;
}

.card-difficulty {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
  color: var(--diff-color);
  background: color-mix(in srgb, var(--diff-color) 10%, transparent);
  flex-shrink: 0;
  font-family: 'Inter', sans-serif;
}

.card-desc {
  margin: 0 0 10px;
  font-size: 11px;
  color: var(--on-surface-variant);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
}

.card-meta {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}

.meta-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--primary) 6%, transparent);
  color: var(--primary);
  font-family: 'Inter', sans-serif;
}

.meta-stat {
  font-size: 10px;
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px;
  color: var(--on-surface-variant);
  font-size: 13px;
}

.clear-btn {
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--surface-container-high);
  color: var(--primary);
  cursor: pointer;
  font-size: 12px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  border: none;
  transition: all 0.15s;
}

.clear-btn:hover {
  background: var(--surface-container-highest);
}
</style>
