# 指标页面设计宪法

> 所有指标教学页面（MACD、MA、RSI、KDJ 等）必须遵循本文档定义的设计规范和组件模式。

---

## 1. 布局架构

### 1.1 整体布局结构

每个指标页面采用 **侧边信息面板 + 主图表区** 的双栏布局：

```
┌──────────────────────────────────────────────────────────┐
│                      AppHeader (固定顶部)                 │
├──────────────┬───────────────────────────────────────────┤
│              │                                           │
│   InfoPanel  │              ChartZone                   │
│   (300px)    │              (自适应)                    │
│              │                                           │
│  ┌────────┐  │  ┌─────────────────────────────────────┐ │
│  │ 指标定义 │  │  │         ChartContainer             │ │
│  ├────────┤  │  │  ┌─────────────────────────────────┐ │ │
│  │ 参数控制 │  │  │  │      K线图表 (62%)            │ │ │
│  ├────────┤  │  │  ├─────────────────────────────────┤ │ │
│  │ 子指标  │  │  │  │      指标图表 (38%)            │ │ │
│  │  开关   │  │  │  └─────────────────────────────────┘ │ │
│  ├────────┤  │  └─────────────────────────────────────┘ │
│  │ 核心要点 │  │  ┌─────────────────────────────────────┐ │
│  │  说明   │  │  │      FeatureJumpBar                 │ │
│  └────────┘  │  └─────────────────────────────────────┘ │
│              │                                           │
│              ├───────────────────────────────────────────┤
│              │                                           │
│              │              CaseZone                     │
│              │           (实战案例库)                      │
│              │                                           │
└──────────────┴───────────────────────────────────────────┘
```

### 1.2 布局约束

| 区域 | 宽度 | 说明 |
|------|------|------|
| AppHeader | `var(--header-height)` 固定 | 60px，grid 第一行 |
| InfoPanel | 300px (min 280px, max 340px) | 左侧固定宽度，flex-shrink: 0 |
| ChartZone | flex: 1，自适应 | 占据剩余空间 |
| CaseZone | 100% 宽度 | 图表区下方独立区域 |

### 1.3 高度分配（图表容器内部）

| 子区域 | 高度比例 | 说明 |
|--------|----------|------|
| K线图表 | 62% | 主价格走势 |
| 指标图表 | 38% | 指标数值变化 |

---

## 2. 组件架构

### 2.1 必需组件清单

每个指标页面必须包含以下组件，统一放置在 `src/components/{indicator}/` 目录下：

```
src/components/{indicator}/
├── {Indicator}TeachingPage.vue   # 页面容器，整合所有子组件
├── {Indicator}InfoPanel.vue       # 左侧信息面板
├── {Indicator}ChartContainer.vue  # 图表区域容器
├── FeatureJumpBar.vue             # 特征跳转标签条
├── CaseLibrary.vue                # 案例库组件
└── SubIndicatorToggle.vue          # 子指标开关组件
```

### 2.2 TeachingPage 容器

**完整模板**（从 MACD 提取，可直接复用）：
```vue
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCaseStore } from '@/stores/case.store'
import { useAnimationStore } from '@/stores/animation.store'
import InfoPanel from './InfoPanel.vue'
import ChartContainer from './ChartContainer.vue'
import CaseLibrary from './CaseLibrary.vue'

const caseStore = useCaseStore()
const animationStore = useAnimationStore()

const isMobile = ref(window.innerWidth < 768)
const chartContainerRef = ref<InstanceType<typeof ChartContainer> | null>(null)
const highlightIndex = ref<number | null>(null)

const isLoading = computed(() => caseStore.isLoading)
const error = computed(() => caseStore.error)
const currentCaseId = computed(() => caseStore.currentCaseId)
const features = computed(() => caseStore.currentFeatures)

function handleResize() {
  isMobile.value = window.innerWidth < 768
}

async function handleSelectCase(caseId: string) {
  highlightIndex.value = null
  await caseStore.loadCase(caseId)
}

function handleCategoryChange(category: string | null) {
  caseStore.setCategoryFilter(category)
}

function handleDifficultyChange(difficulty: string | null) {
  caseStore.setDifficultyFilter(difficulty)
}

function handleJumpToFeature(index: number) {
  highlightIndex.value = index
  chartContainerRef.value?.scrollToFeature(index)
}

function handleClearHighlight() {
  highlightIndex.value = null
  chartContainerRef.value?.clearHighlight()
}

onMounted(async () => {
  window.addEventListener('resize', handleResize)
  if (!caseStore.hasCurrentCase) {
    await caseStore.loadFirstCase()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="teaching-page">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner" />
      <p class="loading-text">加载教学案例...</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-message">
      <div class="error-icon">!</div>
      <p>{{ error }}</p>
      <button class="error-retry-btn" @click="caseStore.loadFirstCase()">重试</button>
    </div>

    <!-- 主内容 -->
    <template v-if="!isLoading && !error">
      <!-- 桌面端布局 -->
      <div v-if="!isMobile" class="main-layout">
        <div class="top-row">
          <div class="chart-zone">
            <ChartContainer
              ref="chartContainerRef"
              :features="features"
              :highlight-index="highlightIndex"
              @clear-highlight="handleClearHighlight"
            />
          </div>
          <aside class="info-panel">
            <InfoPanel
              :features="features"
              :current-index="animationStore.currentIndex"
              @clear-highlight="handleClearHighlight"
            />
          </aside>
        </div>
        <div class="case-zone">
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

      <!-- 移动端布局 -->
      <div v-else class="mobile-layout">
        <div class="mobile-top-row">
          <div class="mobile-chart">
            <ChartContainer
              ref="chartContainerRef"
              :features="features"
              :highlight-index="highlightIndex"
              @clear-highlight="handleClearHighlight"
            />
          </div>
          <aside class="mobile-info-panel">
            <InfoPanel
              :features="features"
              :current-index="-1"
              @jump-to-feature="handleJumpToFeature"
              @clear-highlight="handleClearHighlight"
            />
          </aside>
        </div>
        <div class="mobile-case-library">
          <CaseLibrary
            :case-list="caseStore.filteredCaseList"
            :current-case-id="currentCaseId"
            @select-case="handleSelectCase"
          />
        </div>
      </div>
    </template>
  </div>
</template>
```

**完整样式**（从 MACD 提取）：
```css
.teaching-page {
  /* 分析工坊 v2.0 色彩令牌 */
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

  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--surface);
}

/* 桌面端布局 */
.main-layout {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.top-row {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  gap: 0;
}

.chart-zone {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
}

.chart-zone > * {
  height: 100%;
}

/* InfoPanel 外层容器 */
.info-panel {
  width: 300px;
  min-width: 280px;
  max-width: 340px;
  flex-shrink: 0;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--surface);
  padding: 16px 0 0 0;
}

.info-panel :deep(> *) {
  background: var(--surface-container-lowest, #FFFFFF);
  border-radius: 8px;
  margin: 0 12px;
}

.info-panel::-webkit-scrollbar {
  width: 4px;
}
.info-panel::-webkit-scrollbar-track {
  background: transparent;
}
.info-panel::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  opacity: 0.2;
  border-radius: 4px;
}

/* 案例区 */
.case-zone {
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface);
  padding: 0 16px;
}

.case-zone :deep(> *) {
  background: var(--surface-container-lowest, #FFFFFF);
  border-radius: 8px;
  margin-top: 12px;
}

/* 移动端布局 */
.mobile-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.mobile-top-row {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.mobile-chart {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.mobile-info-panel {
  width: 260px;
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface-container-low);
}

.mobile-case-library {
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--surface-container-low);
}

/* 加载状态 */
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  background: var(--surface);
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 2px solid var(--surface-container-high);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 13px;
  color: var(--on-surface-variant);
  letter-spacing: 0.02em;
  font-family: 'Inter', sans-serif;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 错误提示 */
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  background: var(--surface);
  color: #D32F2F;
}

.error-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(211, 47, 47, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
}

.error-retry-btn {
  padding: 8px 20px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--primary), var(--primary-container));
  color: var(--on-primary);
  cursor: pointer;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  border: none;
  transition: all 0.2s;
}

.error-retry-btn:hover {
  opacity: 0.9;
  box-shadow: 0 4px 16px rgba(0, 73, 219, 0.25);
}
```

### 2.3 InfoPanel 信息面板

**完整模板**（从 MACD 提取）：
```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from '@/stores/store'
import SubIndicatorToggle from './SubIndicatorToggle.vue'

const store = useStore()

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

const currentCase = computed(() => store.currentCase)
const learningPoints = computed(() => currentCase.value?.learningPoints ?? [])
const teachingTips = computed(() => currentCase.value?.teachingTips ?? [])
</script>

<template>
  <div class="info-panel">
    <!-- 案例标题区 -->
    <div class="case-header">
      <h2 class="case-title">{{ currentCase?.name || '指标名称' }}</h2>
      <p class="case-subtitle">{{ currentCase?.nameEn || 'Indicator Name' }}</p>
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
        <div class="def-row">
          <span class="def-key indicator">名称</span>
          <span class="def-formula">计算公式</span>
        </div>
      </div>
    </section>

    <!-- 参数控制区 -->
    <section class="section card">
      <h3 class="section-title">参数</h3>
      <div class="params">
        <div class="param-card">
          <span class="param-val">{{ store.params.fastPeriod }}</span>
          <span class="param-name">FAST</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ store.params.slowPeriod }}</span>
          <span class="param-name">SLOW</span>
        </div>
        <div class="param-card">
          <span class="param-val">{{ store.params.signalPeriod }}</span>
          <span class="param-name">SIGNAL</span>
        </div>
      </div>
    </section>

    <!-- 子指标开关区 -->
    <section class="section card">
      <h3 class="section-title">显示</h3>
      <SubIndicatorToggle />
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
```

**完整样式**（从 MACD 提取）：
```css
.info-panel {
  /* 分析工坊 v2.0 令牌 */
  --surface: #F7F9FC;
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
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
```

### 2.4 ChartContainer 图表容器

**完整模板**（从 MACD 提取）：
```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from '@/stores/store'
import Chart from '@/components/charts/Chart.vue'
import FeatureTooltip from './FeatureTooltip.vue'
import FeatureJumpBar from './FeatureJumpBar.vue'
import type { Feature } from '@/types'

const store = useStore()

const chartRef = ref<InstanceType<typeof Chart> | null>(null)
const tooltipVisible = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const hoveredFeature = ref<Feature | null>(null)
const highlightedType = ref<string | null>(null)
const currentHighlightIndex = ref<number | null>(null)

const props = defineProps<{
  features: Feature[]
  highlightIndex?: number | null
}>()

const emit = defineEmits<{
  clearHighlight: []
}>()

function scrollToFeature(index: number) {
  chartRef.value?.scrollToFeature(index)
}

function clearHighlight() {
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
}

function handleJumpToFeature(type: string, index: number) {
  if (highlightedType.value === type) {
    highlightedType.value = null
    currentHighlightIndex.value = null
    tooltipVisible.value = false
    chartRef.value?.clearHighlight()
    emit('clearHighlight')
  } else {
    highlightedType.value = type
    currentHighlightIndex.value = index
    chartRef.value?.scrollToFeature(index)
    const feature = props.features.find(f => f.index === index)
    if (feature) {
      hoveredFeature.value = feature
      const chartArea = document.querySelector('.chart-area')
      if (chartArea) {
        const rect = chartArea.getBoundingClientRect()
        tooltipPosition.value = { x: rect.right - 300, y: rect.top + 100 }
      }
      tooltipVisible.value = true
    }
  }
}

function handleClearHighlight() {
  highlightedType.value = null
  currentHighlightIndex.value = null
  chartRef.value?.clearHighlight()
  tooltipVisible.value = false
  emit('clearHighlight')
}

function handleChartMouseMove(event: MouseEvent) {
  if (currentHighlightIndex.value !== null) {
    const feature = props.features.find(f => f.index === currentHighlightIndex.value)
    if (feature) {
      hoveredFeature.value = feature
      tooltipPosition.value = { x: event.clientX, y: event.clientY }
      if (!tooltipVisible.value) tooltipVisible.value = true
    }
  }
}

defineExpose({
  scrollToFeature,
  clearHighlight,
})

const klineData = computed(() => store.currentKlines)
const indicatorData = computed(() => store.indicatorData)
const currentIndex = computed(() => store.currentIndex)
const isPlaying = computed(() => store.isPlaying)
const visibility = computed(() => store.visibility)
</script>

<template>
  <div class="chart-container-wrapper">
    <div
      class="chart-area"
      @mousemove="handleChartMouseMove"
      @mouseleave="handleChartMouseLeave"
    >
      <Chart
        ref="chartRef"
        :kline-data="klineData"
        :indicator-data="indicatorData"
        :features="features"
        :visibility="visibility"
        :current-index="currentIndex"
        :is-playing="isPlaying"
        class="chart"
      />
    </div>

    <FeatureJumpBar
      :features="features"
      :current-index="currentIndex"
      :highlighted-type="highlightedType"
      :on-jump="handleJumpToFeature"
      :on-clear-highlight="handleClearHighlight"
      class="feature-jump-bar"
    />

    <FeatureTooltip
      :feature="hoveredFeature"
      :visible="tooltipVisible"
      :position="tooltipPosition"
    />
  </div>
</template>
```

**完整样式**（从 MACD 提取）：
```css
.chart-container-wrapper {
  --surface-container-lowest: #FFFFFF;
  --surface-container-low: #F2F4F7;
  --primary: #0049DB;
  --outline-variant: #C3C5D8;

  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.chart-area {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 16px 16px 0 16px;
  box-sizing: border-box;
}

.chart {
  width: 100%;
  height: 100%;
}

.feature-jump-bar {
  padding: 10px 16px 14px;
  margin: 12px 16px 0;
  background: var(--surface-container-lowest, #FFFFFF);
  border-radius: 8px;
}
```

### 2.5 组件间数据流

```
Navigation (SidebarNav)
  │
  └──► TeachingPage
           │
           ├──► InfoPanel (静态理论内容 + 动态参数)
           │
           ├──► ChartContainer (接收 K线数据 + 指标数据)
           │        │
           │        ├──► K线图表
           │        └──► 指标图表
           │
           ├──► FeatureJumpBar (接收特征点数据)
           │
           └──► CaseLibrary (点击案例 → 更新所有子组件)
```

---

## 3. 视觉设计规范

### 3.1 设计原则

1. **无线条铁律**：不用 border 分隔区域，用色调偏移 + 阴影替代
2. **白色卡片风格**：子区域使用白色背景 + 圆角，浮动在灰色基底上
3. **间距一致性**：使用 CSS 变量定义间距，禁止硬编码像素值
4. **全大写标签**：section-title 使用 `text-transform: uppercase`

### 3.2 完整 CSS 变量令牌

以下变量在 `TeachingPage` 组件内定义，子组件直接使用：

```css
/* 分析工坊 v2.0 色彩令牌 */
:root {
  /* 基底色 */
  --surface: #F7F9FC;
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #D1D3D6;

  /* 主色调 */
  --primary: #0049DB;
  --primary-container: #2962FF;
  --on-primary: #FFFFFF;

  /* 文字色 */
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  /* 辅助色 */
  --tertiary-warn: #9E3500;
  --tertiary-success: #2E7D32;

  /* 间距 */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;

  /* 圆角 */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}
```

### 3.3 指标配色约定

每个指标在组件内定义自己的配色常量：

```css
/* ========== MACD 配色 ========== */
--dif-color: #2563EB;           /* DIF 线 - 蓝色 */
--dea-color: #F59E0B;           /* DEA 线 - 橙色 */
--macd-positive: #10B981;       /* MACD 正柱 - 绿色 */
--macd-negative: #EF4444;       /* MACD 负柱 - 红色 */

/* ========== MA 均线配色 ========== */
--ma5-color: #94A3B8;           /* MA5 - 灰色 */
--ma10-color: #3B82F6;          /* MA10 - 蓝色 */
--ma20-color: #8B5CF6;          /* MA20 - 紫色 */
--ma30-color: #F59E0B;          /* MA30 - 橙色 */
--ma60-color: #EF4444;          /* MA60 - 红色 */

/* ========== RSI 配色 ========== */
--rsi-line: #8B5CF6;            /* RSI 线 - 紫色 */
--rsi-overbought: #EF4444;       /* 超买区 - 红色 */
--rsi-oversold: #10B981;        /* 超卖区 - 绿色 */
--rsi-mid: #94A3B8;             /* 中轴 - 灰色 */

/* ========== KDJ 配色 ========== */
--k-line: #2563EB;              /* K 线 - 蓝色 */
--d-line: #F59E0B;               /* D 线 - 橙色 */
--j-line: #8B5CF6;               /* J 线 - 紫色 */

/* ========== K线配色 ========== */
--kline-up: #EF4444;             /* 阳线 - 红色 */
--kline-down: #10B981;           /* 阴线 - 绿色 */
--kline-border: #E6E8EB;         /* 边框 - 灰色 */

/* ========== 特征标注配色 ========== */
--golden-cross: #FFD700;         /* 金叉 - 金色 */
--dead-cross: #EF4444;           /* 死叉 - 红色 */
--divergence: #8B5CF6;           /* 背离 - 紫色 */
--playline: #0049DB;             /* 播放线 - 主色蓝 */

/* ========== 难度标签配色 ========== */
--difficulty-beginner: #86C28A;     /* 入门 - 绿色 */
--difficulty-elementary: #7BA3D4;   /* 初级 - 蓝色 */
--difficulty-intermediate: #E8A87C;  /* 中级 - 橙色 */
--difficulty-advanced: #D4857A;      /* 高级 - 红色 */
```

### 3.4 字体规范

```css
/* 主字体 */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

/* 数字/代码字体 */
font-family: 'JetBrains Mono', 'SF Mono', 'Menlo', monospace;

/* 字号规范 */
--text-xs: 10px;    /* 标签文字 */
--text-sm: 11px;    /* 辅助说明 */
--text-base: 12px;  /* 正文 */
--text-lg: 13px;    /* 强调 */
--text-xl: 17px;    /* 标题 */

/* 字重规范 */
font-weight: 400;   /* 常规 */
font-weight: 500;   /* 中等 */
font-weight: 600;   /* 半粗 */
font-weight: 700;   /* 粗体 */

/* 数字等宽 */
font-variant-numeric: tabular-nums;
```

### 3.5 阴影规范

```css
/* 白色卡片悬浮阴影 */
box-shadow: 0 1px 3px rgba(25, 28, 30, 0.04);

/* 侧边栏基底阴影 */
box-shadow: 2px 0 12px -4px rgba(25, 28, 30, 0.06);

/* 按钮悬浮阴影 */
box-shadow: 0 4px 16px rgba(0, 73, 219, 0.25);
```

### 3.6 滚动条规范

```css
/* 垂直滚动条 */
::-webkit-scrollbar {
  width: 4px;  /* 或 3px */
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  opacity: 0.2;
  border-radius: 4px;  /* 或 3px */
}
```

---

## 4. 内容分布规范

### 4.1 InfoPanel 内容结构

每个指标的 InfoPanel 必须包含以下固定模块（按顺序）：

| 模块 | CSS class | 内容 | 必需 |
|------|-----------|------|------|
| 案例标题 | `.case-header` | 指标名称（中/英）+ 难度标签 | ✅ |
| 指标定义 | `.section.card` | 各子指标的计算公式 | ✅ |
| 参数控制 | `.section.card` | 参数卡片，显示当前值 | ✅ |
| 显示控制 | `.section.card` | 子指标开关 | ✅ |
| 核心要点 | `.section.card` | 学习要点列表 | ✅ |
| 教学提示 | `.section.card` | 进阶提示（可选） | ⚪ |
| 风险提示 | `.risk-notice` | 固定在底部 | ✅ |

### 4.2 CaseLibrary 案例库结构

| 案例类型 | 教学目的 | 数量 |
|----------|----------|------|
| 标准形态 | 识别最基础的信号 | 1 |
| 进阶形态 | 识别复杂但有效的信号 | 2-3 |
| 背离/特殊 | 识别高阶反转信号 | 1-2 |
| 失败信号 | 识别假信号，避免亏损 | 1 |

**每个案例必须包含**：
- `id`: 唯一标识
- `name`: 中文名称
- `nameEn`: 英文名称
- `difficulty`: 难度等级 (beginner/elementary/intermediate/advanced)
- `category`: 分类
- `learningPoints`: 学习要点数组
- `tradingAdvice`: 交易建议

---

## 5. 动画播放系统规范

### 5.1 播放控制面板

统一使用 `PlayControl` 组件，包含：

| 控件 | 功能 |
|------|------|
| 播放/暂停 | 切换播放状态 |
| 单步前进 | 前进一帧 |
| 单步后退 | 后退一帧 |
| 进度条 | 可拖拽跳转 |
| 速度控制 | 0.5x / 1x / 2x |
| 循环开关 | 自动循环播放 |

### 5.2 蓝色播放线

```css
/* 播放线样式 */
.playline {
  color: #0049DB;
  width: 2px;
}
```

### 5.3 特征点标注

| 类型 | 形状 | CSS 变量 |
|------|------|----------|
| 买入信号 | 金色圆圈 | `--golden-cross: #FFD700` |
| 卖出信号 | 红色圆圈 | `--dead-cross: #EF4444` |
| 背离标注 | 虚线连接 + 箭头 | `--divergence: #8B5CF6` |
| 特殊位置 | 水平线 | 对应指标色 |

---

## 6. 数据模型规范

### 6.1 统一数据结构

```typescript
// 指标通用数据结构
interface IndicatorTeachingData {
  meta: {
    id: string;
    name: string;
    description: string;
  };
  parameters: Parameter[];
  klines: Kline[];
  indicatorData: Record<string, number[]>;
  features: Feature[];
  cases: Case[];
}
```

### 6.2 模拟数据水印

**所有图表必须显示水印**：
```
模拟数据，仅供教学使用
```

---

## 7. 文件命名规范

| 类型 | 命名格式 | 示例 |
|------|----------|------|
| 页面容器 | `{Indicator}TeachingPage.vue` | `MaTeachingPage.vue` |
| 信息面板 | `{Indicator}InfoPanel.vue` | `MaInfoPanel.vue` |
| 图表容器 | `{Indicator}ChartContainer.vue` | `MaChartContainer.vue` |
| 图表组件 | `{Indicator}Chart.vue` | `MaChart.vue` |
| 案例库 | `{Indicator}CaseLibrary.vue` | `MaCaseLibrary.vue` |
| 计算器 | `calculator.ts` | `maCalculator.ts` |
| 数据生成器 | `dataGenerator.ts` | `maDataGenerator.ts` |
| 类型定义 | `types.ts` | `maTypes.ts` |
| Store | `{indicator}Store.ts` | `maStore.ts` |

### 7.1 目录结构

```
src/components/{indicator}/
├── {Indicator}TeachingPage.vue    # 页面容器
├── {Indicator}InfoPanel.vue       # 信息面板
├── {Indicator}ChartContainer.vue   # 图表容器
├── {Indicator}Chart.vue            # 图表组件
├── {Indicator}CaseLibrary.vue      # 案例库
├── SubIndicatorToggle.vue          # 子指标开关
├── FeatureJumpBar.vue              # 特征跳转条
├── FeatureTooltip.vue              # 特征提示

src/core/{indicator}/
├── calculator.ts                   # 指标计算
├── dataGenerator.ts                # 模拟数据生成
├── types.ts                        # 类型定义

src/stores/
├── {indicator}Store.ts             # 状态管理
```

---

## 8. 验收清单

新建指标页面时，对照以下清单自检：

### 布局与结构
- [ ] 使用 `TeachingPage` 容器结构
- [ ] InfoPanel 宽度 300px，左侧固定
- [ ] ChartZone 占据剩余空间
- [ ] CaseZone 在图表区下方
- [ ] 移动端布局 (isMobile < 768px) 正常

### 视觉风格
- [ ] 色彩令牌正确使用 (surface, primary, on-surface 等)
- [ ] InfoPanel 使用白色卡片 + 圆角 (8px/10px)
- [ ] 无 border 分隔，用阴影/间距
- [ ] section-title 使用全大写 (text-transform: uppercase)
- [ ] 所有间距使用 CSS 变量
- [ ] 滚动条样式统一

### 内容完整性
- [ ] 指标定义清晰（各子指标 + 公式）
- [ ] 参数控制显示当前值
- [ ] 子指标开关功能正常
- [ ] 核心要点列出 (3-5 条)
- [ ] 风险提示固定在底部

### 功能完整性
- [ ] K 线图表正常渲染
- [ ] 指标图表正常渲染
- [ ] 播放控制功能完整
- [ ] 蓝色播放线正常显示
- [ ] 案例切换功能正常
- [ ] 水印正确显示

### 响应式
- [ ] 桌面端（≥1024px）布局正常
- [ ] 平板端（768-1023px）侧边栏抽屉式
- [ ] 移动端（<768px）侧边栏抽屉式

---

## 9. 参考实现

- **MACD 指标页面**：`src/components/macd/` 是本文档的最佳实践参考
- 严格按照 MACD 的组件结构、样式规范、内容组织来开发新指标页面
- 如有疑问，先看 MACD 如何实现，再对照本文档核验
