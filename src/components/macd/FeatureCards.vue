<script setup lang="ts">
/**
 * 特征说明卡片组件
 * 在关键点自动弹出特征说明
 */

import { computed } from 'vue'
import { useAnimationStore } from '@/stores/animation.store'
import type { Feature, MACDChartTheme } from '@/core/macd/types'
import FeatureJumpBar from './FeatureJumpBar.vue'

const props = withDefaults(defineProps<{
  features: Feature[]
  currentIndex: number
  theme?: MACDChartTheme
}>(), {
  theme: 'dark',
})

const animationStore = useAnimationStore()

function jumpToPosition(index: number) {
  animationStore.seekTo(index)
}

const currentFeature = computed(() => {
  return props.features.find(f => f.index === props.currentIndex)
})

const isVisible = computed(() => currentFeature.value !== undefined)

function getFeatureTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    golden_cross: '金叉信号',
    death_cross: '死叉信号',
    top_divergence: '顶背离',
    bottom_divergence: '底背离',
    zero_axis_support: '零轴支撑',
    zero_axis_resistance: '零轴压制',
    histogram_contraction: '柱体收缩',
    histogram_expansion: '柱体放大',
    histogram_expansion_above_zero: '0轴上方柱体放大',
    histogram_contraction_above_zero: '0轴上方柱体收缩',
    histogram_expansion_below_zero: '0轴下方柱体放大',
    histogram_contraction_below_zero: '0轴下方柱体收缩',
    double_golden_cross: '二次金叉',
    failed_golden_cross: '失败金叉',
  }
  return labels[type] || type
}

function getFeatureTypeColor(type: string): string {
  const colors: Record<string, string> = {
    golden_cross: '#e3b341',
    double_golden_cross: '#e3b341',
    death_cross: '#f85149',
    failed_golden_cross: '#f85149',
    top_divergence: '#f85149',
    bottom_divergence: '#3fb950',
    zero_axis_support: '#3fb950',
    zero_axis_resistance: '#f85149',
    histogram_contraction: '#d29922',
    histogram_expansion: '#d29922',
    histogram_expansion_above_zero: '#3fb950',
    histogram_contraction_above_zero: '#f0883e',
    histogram_expansion_below_zero: '#f85149',
    histogram_contraction_below_zero: '#58a6ff',
  }
  return colors[type] || '#8b949e'
}
</script>

<template>
  <div class="feature-cards-wrapper">
    <Transition name="card-fade">
      <div
        v-if="isVisible && currentFeature"
        class="feature-card"
        :style="{ '--card-color': getFeatureTypeColor(currentFeature.type) }"
      >
        <div class="card-header">
          <span class="feature-badge">
            {{ getFeatureTypeLabel(currentFeature.type) }}
          </span>
          <span class="feature-priority" :class="currentFeature.priority">
            {{ currentFeature.priority === 'high' ? '重要' : currentFeature.priority === 'medium' ? '一般' : '辅助' }}
          </span>
        </div>

        <div class="card-body">
          <h4 class="feature-title">{{ currentFeature.description }}</h4>

          <div class="explanations">
            <div class="expl-row">
              <span class="expl-key">现象</span>
              <span class="expl-val">{{ currentFeature.explanation.phenomenon }}</span>
            </div>
            <div class="expl-row">
              <span class="expl-key">原因</span>
              <span class="expl-val">{{ currentFeature.explanation.reason }}</span>
            </div>
            <div class="expl-row">
              <span class="expl-key">意义</span>
              <span class="expl-val">{{ currentFeature.explanation.tradingSignificance }}</span>
            </div>
            <div v-if="currentFeature.explanation.注意事项" class="expl-row warn">
              <span class="expl-key">注意</span>
              <span class="expl-val">{{ currentFeature.explanation.注意事项 }}</span>
            </div>
            <div v-if="currentFeature.explanation.检测逻辑" class="expl-row detect">
              <span class="expl-key">检测</span>
              <span class="expl-val">{{ currentFeature.explanation.检测逻辑 }}</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <FeatureJumpBar
      :features="features"
      :current-index="currentIndex"
      :on-jump="jumpToPosition"
    />
  </div>
</template>

<style scoped>
.feature-cards-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.feature-card {
  padding: 10px 14px;
  background: color-mix(in srgb, var(--card-color) 5%, #161b22);
  border-left: 3px solid var(--card-color);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.feature-badge {
  padding: 2px 10px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--card-color);
  background: color-mix(in srgb, var(--card-color) 12%, transparent);
}

.feature-priority {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 500;
}

.feature-priority.high { background: rgba(248, 81, 73, 0.12); color: #f85149; }
.feature-priority.medium { background: rgba(210, 153, 34, 0.12); color: #d29922; }
.feature-priority.low { background: rgba(139, 148, 158, 0.12); color: #8b949e; }

.feature-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: #e6edf3;
}

.explanations {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.expl-row {
  display: flex;
  gap: 8px;
  font-size: 12px;
}

.expl-key {
  font-weight: 600;
  min-width: 32px;
  color: var(--card-color);
  flex-shrink: 0;
  font-size: 11px;
}

.expl-val {
  color: #c9d1d9;
  line-height: 1.45;
}

.expl-row.warn .expl-key { color: #d29922; }
.expl-row.warn .expl-val { color: #d29922; font-style: italic; }

.expl-row.detect {
  padding: 4px 8px;
  background: rgba(88, 166, 255, 0.06);
  border-radius: 4px;
}
.expl-row.detect .expl-key { color: #58a6ff; font-size: 10px; }
.expl-row.detect .expl-val { font-size: 11px; opacity: 0.85; }

/* 过渡动画 */
.card-fade-enter-active, .card-fade-leave-active { transition: all 0.25s ease; }
.card-fade-enter-from, .card-fade-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
