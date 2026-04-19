<script setup lang="ts">
/**
 * 特征说明卡片组件
 * 在关键点自动弹出特征说明
 */

import { computed, ref } from 'vue'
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

// 跳转到指定位置
function jumpToPosition(index: number) {
  animationStore.seekTo(index)
}

// 当前特征点
const currentFeature = computed(() => {
  return props.features.find(f => f.index === props.currentIndex)
})

// 是否显示卡片
const isVisible = computed(() => {
  return currentFeature.value !== undefined
})

// 主题样式
const isDark = computed(() => props.theme === 'dark')

/**
 * 获取特征点类型标签
 */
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
    double_golden_cross: '二次金叉',
    failed_golden_cross: '失败金叉',
  }
  return labels[type] || type
}

/**
 * 获取特征点类型颜色
 */
function getFeatureTypeColor(type: string): string {
  const colors: Record<string, string> = {
    golden_cross: '#FFD700',
    double_golden_cross: '#FFD700',
    death_cross: '#FF4444',
    failed_golden_cross: '#FF4444',
    top_divergence: '#FF6B6B',
    bottom_divergence: '#4ECDC4',
    zero_axis_support: '#4CAF50',
    zero_axis_resistance: '#F44336',
    histogram_contraction: '#9C27B0',
    histogram_expansion: '#00BCD4',
  }
  return colors[type] || '#888888'
}
</script>

<template>
  <div class="feature-cards-wrapper">
    <!-- 特征说明卡片 -->
    <Transition name="card-fade">
      <div
        v-if="isVisible && currentFeature"
        class="feature-cards"
        :class="{ dark: isDark, light: !isDark }"
      >
        <div class="card-header">
          <span
            class="feature-badge"
            :style="{ backgroundColor: getFeatureTypeColor(currentFeature.type) }"
          >
            {{ getFeatureTypeLabel(currentFeature.type) }}
          </span>
          <span class="feature-priority" :class="currentFeature.priority">
            {{ currentFeature.priority === 'high' ? '重要' : currentFeature.priority === 'medium' ? '一般' : '辅助' }}
          </span>
        </div>

        <div class="card-content">
          <h4 class="feature-title">{{ currentFeature.description }}</h4>

          <div class="explanation">
            <div class="explanation-item">
              <span class="explanation-label">现象</span>
              <span class="explanation-text">{{ currentFeature.explanation.phenomenon }}</span>
            </div>

            <div class="explanation-item">
              <span class="explanation-label">原因</span>
              <span class="explanation-text">{{ currentFeature.explanation.reason }}</span>
            </div>

            <div class="explanation-item">
              <span class="explanation-label">意义</span>
              <span class="explanation-text">{{ currentFeature.explanation.tradingSignificance }}</span>
            </div>

            <div v-if="currentFeature.explanation.注意事项" class="explanation-item warning">
              <span class="explanation-label">注意</span>
              <span class="explanation-text">{{ currentFeature.explanation.注意事项 }}</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 特征点跳转栏 -->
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
  gap: 8px;
}

.feature-cards {
  padding: 10px;
  border-radius: 8px;
  background: rgba(33, 150, 243, 0.1);
  border: 1px solid rgba(33, 150, 243, 0.3);
}

.feature-cards.dark {
  background: rgba(33, 150, 243, 0.15);
  border-color: rgba(33, 150, 243, 0.4);
}

.feature-cards.light {
  background: rgba(33, 150, 243, 0.05);
  border-color: rgba(33, 150, 243, 0.2);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.feature-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.feature-priority {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 3px;
}

.feature-priority.high {
  background: rgba(244, 67, 54, 0.2);
  color: #F44336;
}

.feature-priority.medium {
  background: rgba(255, 152, 0, 0.2);
  color: #FF9800;
}

.feature-priority.low {
  background: rgba(158, 158, 158, 0.2);
  color: #9E9E9E;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.feature-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: inherit;
}

.explanation {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.explanation-item {
  display: flex;
  gap: 8px;
  font-size: 13px;
}

.explanation-label {
  font-weight: 600;
  min-width: 40px;
  color: #2196F3;
  flex-shrink: 0;
}

.explanation-text {
  opacity: 0.9;
  line-height: 1.4;
}

.explanation-item.warning .explanation-label {
  color: #FF9800;
}

.explanation-item.warning .explanation-text {
  color: #FF9800;
  font-style: italic;
}

/* 过渡动画 */
.card-fade-enter-active,
.card-fade-leave-active {
  transition: all 0.3s ease;
}

.card-fade-enter-from,
.card-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
