<script setup lang="ts">
/**
 * 通用案例库组件
 * 设计规范: 分析工坊 v2.0 — surface层级嵌套, 无线条铁律
 */

import { computed } from 'vue'
import type { CaseMeta, CaseDifficulty, CaseCategory } from './types'
import { DIFFICULTY_LABELS, DIFFICULTY_COLORS } from './types'

const props = withDefaults(defineProps<{
  caseList: CaseMeta[]
  currentCaseId?: string | null
  category?: string | null
  difficulty?: string | null
  categories?: CaseCategory[]
  difficulties?: { value: CaseDifficulty; label: string; color: string }[]
}>(), {
  currentCaseId: null,
  category: null,
  difficulty: null,
  categories: () => [],
  difficulties: () => [],
})

const emit = defineEmits<{
  selectCase: [caseId: string]
  changeCategory: [category: string | null]
  changeDifficulty: [difficulty: string | null]
}>()

// 分类选项
const categoryOptions = computed(() => {
  const defaultOptions = [
    { value: null, label: '全部' },
    ...props.categories.map(c => ({ value: c.id, label: c.label })),
  ]
  return defaultOptions
})

// 难度选项
const difficultyOptions = computed(() => {
  const defaultOptions = [
    { value: null, label: '全部', color: '#44474E' },
    ...props.difficulties,
  ]
  return defaultOptions
})

// 过滤后的案例列表
const filteredCases = computed(() => {
  let cases = props.caseList
  if (props.category) cases = cases.filter(c => c.category === props.category)
  if (props.difficulty) cases = cases.filter(c => c.difficulty === props.difficulty)
  return cases
})

// 获取难度标签
function getDifficultyLabel(d: CaseDifficulty): string {
  return DIFFICULTY_LABELS[d] || d
}

// 获取难度颜色
function getDifficultyColor(d: CaseDifficulty): string {
  return DIFFICULTY_COLORS[d] || '#44474E'
}

// 获取分类标签
function getCategoryLabel(c: string): string {
  const cat = props.categories.find(cat => cat.id === c)
  return cat?.label || c
}

// 处理案例选择
function handleCaseSelect(caseId: string) {
  emit('selectCase', caseId)
}

// 处理分类变更
function handleCategoryChange(category: string | null) {
  emit('changeCategory', category)
}

// 处理难度变更
function handleDifficultyChange(difficulty: string | null) {
  emit('changeDifficulty', difficulty)
}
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
            :key="String(opt.value)"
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
            :key="String(opt.value)"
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
      <button class="clear-btn" @click="() => { handleCategoryChange(null); handleDifficultyChange(null) }">
        清除筛选
      </button>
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

/* 筛选栏 */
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

/* 案例列表 */
.case-list {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

/* 案例卡片 */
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
