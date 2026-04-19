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

// 分类选项
const categoryOptions = [
  { value: null, label: '全部' },
  { value: CaseCategoryEnum.BasicSignal, label: '基础信号' },
  { value: CaseCategoryEnum.DivergenceAnalysis, label: '背离分析' },
  { value: CaseCategoryEnum.PatternAnalysis, label: '形态分析' },
]

// 难度选项
const difficultyOptions = [
  { value: null, label: '全部' },
  { value: DifficultyEnum.Beginner, label: '入门' },
  { value: DifficultyEnum.Elementary, label: '初级' },
  { value: DifficultyEnum.Intermediate, label: '中级' },
  { value: DifficultyEnum.Advanced, label: '高级' },
]

// 过滤后的案例列表
const filteredCases = computed(() => {
  let cases = props.caseList

  if (props.category) {
    cases = cases.filter(c => c.category === props.category)
  }

  if (props.difficulty) {
    cases = cases.filter(c => c.difficulty === props.difficulty)
  }

  return cases
})

// 分类统计数据
const categoryStats = computed(() => {
  const stats: Record<string, number> = {
    [CaseCategoryEnum.BasicSignal]: 0,
    [CaseCategoryEnum.DivergenceAnalysis]: 0,
    [CaseCategoryEnum.PatternAnalysis]: 0,
  }

  props.caseList.forEach(c => {
    stats[c.category] = (stats[c.category] || 0) + 1
  })

  return stats
})

/**
 * 获取难度标签
 */
function getDifficultyLabel(difficulty: Difficulty): string {
  const labels: Record<string, string> = {
    [DifficultyEnum.Beginner]: '入门',
    [DifficultyEnum.Elementary]: '初级',
    [DifficultyEnum.Intermediate]: '中级',
    [DifficultyEnum.Advanced]: '高级',
  }
  return labels[difficulty] || difficulty
}

/**
 * 获取难度颜色
 */
function getDifficultyColor(difficulty: Difficulty): string {
  const colors: Record<string, string> = {
    [DifficultyEnum.Beginner]: '#4CAF50',
    [DifficultyEnum.Elementary]: '#2196F3',
    [DifficultyEnum.Intermediate]: '#FF9800',
    [DifficultyEnum.Advanced]: '#F44336',
  }
  return colors[difficulty] || '#888888'
}

/**
 * 获取分类标签
 */
function getCategoryLabel(category: CaseCategory): string {
  const labels: Record<string, string> = {
    [CaseCategoryEnum.BasicSignal]: '基础信号',
    [CaseCategoryEnum.DivergenceAnalysis]: '背离分析',
    [CaseCategoryEnum.PatternAnalysis]: '形态分析',
  }
  return labels[category] || category
}

/**
 * 获取分类图标
 */
function getCategoryIcon(category: CaseCategory): string {
  const icons: Record<string, string> = {
    [CaseCategoryEnum.BasicSignal]: 'i-carbon-crossroads',
    [CaseCategoryEnum.DivergenceAnalysis]: 'i-carbon-chart-line-data',
    [CaseCategoryEnum.PatternAnalysis]: 'i-carbon-areas',
  }
  return icons[category] || 'i-carbon-document'
}

/**
 * 获取特征数量描述
 */
function getFeatureCountText(count: number): string {
  if (count === 0) return '无特征点'
  if (count === 1) return '1个特征点'
  return `${count}个特征点`
}

/**
 * 处理案例选择
 */
function handleCaseSelect(caseId: string) {
  emit('selectCase', caseId)
}

/**
 * 处理分类筛选
 */
function handleCategoryChange(category: CaseCategory | null) {
  emit('changeCategory', category)
}

/**
 * 处理难度筛选
 */
function handleDifficultyChange(difficulty: Difficulty | null) {
  emit('changeDifficulty', difficulty)
}
</script>

<template>
  <div class="case-library">
    <!-- 头部 -->
    <header class="library-header">
      <h2 class="library-title">
        <span class="title-icon i-carbon-notebook" />
        案例库
      </h2>
      <span class="case-count">{{ filteredCases.length }} 个案例</span>
    </header>

    <!-- 筛选器 -->
    <div class="filters">
      <!-- 分类筛选 -->
      <div class="filter-group">
        <label class="filter-label">分类</label>
        <div class="filter-buttons">
          <button
            v-for="opt in categoryOptions"
            :key="String(opt.value)"
            class="filter-btn"
            :class="{ active: category === opt.value }"
            @click="handleCategoryChange(opt.value)"
          >
            {{ opt.label }}
            <span v-if="opt.value && categoryStats[opt.value]" class="filter-count">
              {{ categoryStats[opt.value] }}
            </span>
          </button>
        </div>
      </div>

      <!-- 难度筛选 -->
      <div class="filter-group">
        <label class="filter-label">难度</label>
        <div class="filter-buttons">
          <button
            v-for="opt in difficultyOptions"
            :key="String(opt.value)"
            class="filter-btn"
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
        :aria-selected="currentCaseId === caseItem.id"
        @click="handleCaseSelect(caseItem.id)"
        @keydown.enter="handleCaseSelect(caseItem.id)"
        @keydown.space.prevent="handleCaseSelect(caseItem.id)"
      >
        <!-- 卡片头部 -->
        <div class="card-header">
          <span class="category-badge" :title="getCategoryLabel(caseItem.category)">
            <span :class="getCategoryIcon(caseItem.category)" />
          </span>
          <span
            class="difficulty-badge"
            :style="{ backgroundColor: getDifficultyColor(caseItem.difficulty) }"
          >
            {{ getDifficultyLabel(caseItem.difficulty) }}
          </span>
        </div>

        <!-- 卡片内容 -->
        <h3 class="case-name">{{ caseItem.name }}</h3>
        <p class="case-description">{{ caseItem.shortDescription }}</p>

        <!-- 卡片底部 -->
        <div class="card-footer">
          <span class="case-meta">
            <span class="meta-icon i-carbon-data-structured" />
            {{ caseItem.klineCount }} 根K线
          </span>
          <span class="case-meta">
            <span class="meta-icon i-carbon-bookmark" />
            {{ getFeatureCountText(caseItem.featureCount) }}
          </span>
        </div>

        <!-- 当前选中指示器 -->
        <div v-if="currentCaseId === caseItem.id" class="active-indicator" />
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredCases.length === 0" class="empty-state">
      <span class="empty-icon i-carbon-search" />
      <p class="empty-text">没有找到匹配的案例</p>
      <button class="empty-btn" @click="() => { emit('changeCategory', null); emit('changeDifficulty', null) }">
        清除筛选
      </button>
    </div>
  </div>
</template>

<style scoped>
.case-library {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  gap: 16px;
}

/* 头部 */
.library-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.library-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.title-icon {
  font-size: 20px;
  color: #2196F3;
}

.case-count {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

/* 筛选器 */
.filters {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
}

.filter-btn.active {
  background: rgba(33, 150, 243, 0.2);
  border-color: #2196F3;
  color: #2196F3;
}

.filter-count {
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
}

/* 案例列表 */
.case-list {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
  overflow-y: auto;
  padding: 4px;
}

/* 案例卡片 */
.case-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
}

.case-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.case-card.active {
  background: rgba(33, 150, 243, 0.1);
  border-color: #2196F3;
}

.case-card:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.4);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.category-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: rgba(33, 150, 243, 0.2);
  color: #2196F3;
  font-size: 14px;
}

.difficulty-badge {
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  color: white;
}

.case-name {
  margin: 0 0 6px 0;
  font-size: 15px;
  font-weight: 600;
  color: inherit;
}

.case-description {
  margin: 0;
  flex: 1;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  gap: 12px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.case-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.meta-icon {
  font-size: 12px;
}

/* 当前选中指示器 */
.active-indicator {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2196F3;
  box-shadow: 0 0 8px rgba(33, 150, 243, 0.6);
}

/* 空状态 */
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: rgba(255, 255, 255, 0.3);
}

.empty-text {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
}

.empty-btn {
  padding: 8px 16px;
  font-size: 13px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
}

/* 滚动条 */
.case-list::-webkit-scrollbar {
  width: 6px;
}

.case-list::-webkit-scrollbar-track {
  background: transparent;
}

.case-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.case-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
