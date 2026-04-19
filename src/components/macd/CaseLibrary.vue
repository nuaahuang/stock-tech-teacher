<script setup lang="ts">
/**
 * 案例库组件
 * 展示和浏览所有教学案例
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
    [DifficultyEnum.Beginner]: '#3fb950',
    [DifficultyEnum.Elementary]: '#58a6ff',
    [DifficultyEnum.Intermediate]: '#d29922',
    [DifficultyEnum.Advanced]: '#f85149',
  }
  return colors[d] || '#8b949e'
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
    <!-- 筛选栏 -->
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
  display: flex;
  flex-direction: column;
  padding: 12px 14px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  gap: 4px;
  background: rgba(22, 27, 34, 0.6);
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
  color: #8b949e;
  cursor: pointer;
  transition: all 0.15s;
}

.filter-chip:hover {
  color: #c9d1d9;
}

.filter-chip.active {
  background: rgba(88, 166, 255, 0.15);
  color: #58a6ff;
  font-weight: 600;
}

/* 案例列表 */
.case-list {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.case-list::-webkit-scrollbar {
  height: 4px;
}
.case-list::-webkit-scrollbar-track {
  background: transparent;
}
.case-list::-webkit-scrollbar-thumb {
  background: rgba(48, 54, 61, 0.6);
  border-radius: 2px;
}

/* 案例卡片 */
.case-card {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  max-width: 220px;
  padding: 12px;
  border-radius: 8px;
  background: #0d1117;
  border: 1px solid rgba(48, 54, 61, 0.6);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}

.case-card:hover {
  border-color: rgba(88, 166, 255, 0.3);
  background: rgba(13, 17, 23, 0.9);
}

.case-card.active {
  border-color: #58a6ff;
  background: rgba(88, 166, 255, 0.06);
  box-shadow: 0 0 0 1px rgba(88, 166, 255, 0.2);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.card-name {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #e6edf3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-difficulty {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 8px;
  color: var(--diff-color);
  background: color-mix(in srgb, var(--diff-color) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--diff-color) 20%, transparent);
  flex-shrink: 0;
}

.card-desc {
  margin: 0 0 8px;
  font-size: 11px;
  color: #8b949e;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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
  background: rgba(88, 166, 255, 0.08);
  color: #58a6ff;
}

.meta-stat {
  font-size: 10px;
  color: #6e7681;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px;
  color: #8b949e;
  font-size: 13px;
}

.clear-btn {
  padding: 6px 14px;
  border: 1px solid rgba(48, 54, 61, 0.6);
  border-radius: 6px;
  background: transparent;
  color: #58a6ff;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.15s;
}

.clear-btn:hover {
  background: rgba(88, 166, 255, 0.08);
}
</style>
