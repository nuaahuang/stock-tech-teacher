<script setup lang="ts">
/**
 * 特征说明卡片组件
 * 设计规范: 分析工坊 v2.0 — 无线条铁律, 左色条, 环境阴影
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
    golden_cross: '#E65100',
    double_golden_cross: '#E65100',
    death_cross: '#9E3500',
    failed_golden_cross: '#9E3500',
    top_divergence: '#9E3500',
    bottom_divergence: '#2E7D32',
    zero_axis_support: '#2E7D32',
    zero_axis_resistance: '#9E3500',
    histogram_contraction: '#E65100',
    histogram_expansion: '#E65100',
    histogram_expansion_above_zero: '#2E7D32',
    histogram_contraction_above_zero: '#E65100',
    histogram_expansion_below_zero: '#9E3500',
    histogram_contraction_below_zero: '#0049DB',
  }
  return colors[type] || '#44474E'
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
  --surface-container-lowest: #FFFFFF;
  --surface-container-low: #F2F4F7;
  --primary: #0049DB;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  display: flex;
  flex-direction: column;
  gap: 0;
}

.feature-card {
  padding: 10px 20px;
  background: color-mix(in srgb, var(--card-color) 3%, var(--surface-container-lowest));
  border-left: 3px solid color-mix(in srgb, var(--card-color) 60%, transparent);
  /* 环境阴影: on_surface 6%, blur 32px, spread -4px */
  box-shadow: 0 4px 16px rgba(25, 28, 30, 0.04);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.feature-badge {
  padding: 2px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--card-color);
  background: color-mix(in srgb, var(--card-color) 8%, transparent);
  font-family: 'Inter', sans-serif;
}

.feature-priority {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 500;
  font-family: 'Inter', sans-serif;
}

.feature-priority.high { background: color-mix(in srgb, #9E3500 8%, transparent); color: #9E3500; }
.feature-priority.medium { background: color-mix(in srgb, #E65100 8%, transparent); color: #E65100; }
.feature-priority.low { background: color-mix(in srgb, var(--on-surface-variant) 8%, transparent); color: var(--on-surface-variant); }

.feature-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--on-surface);
  font-family: 'Inter', sans-serif;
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
  font-family: 'Inter', sans-serif;
}

.expl-val {
  color: var(--on-surface);
  line-height: 1.45;
  font-family: 'Inter', sans-serif;
}

.expl-row.warn .expl-key { color: #E65100; }
.expl-row.warn .expl-val { color: #E65100; font-style: italic; }

.expl-row.detect {
  padding: 4px 8px;
  background: color-mix(in srgb, var(--primary) 4%, transparent);
  border-radius: 4px;
}
.expl-row.detect .expl-key { color: var(--primary); font-size: 10px; }
.expl-row.detect .expl-val { font-size: 11px; opacity: 0.85; }

/* 过渡动画 */
.card-fade-enter-active, .card-fade-leave-active { transition: all 0.25s ease; }
.card-fade-enter-from, .card-fade-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
