<script setup lang="ts">
/**
 * 子指标开关组件
 * 控制 DIF 线、DEA 线、MACD 柱、零轴、价格标签的显示/隐藏
 */

import { computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import type { SubIndicatorType } from '@/core/macd/types'

const macdStore = useMacdStore()

/** 指标开关配置 */
const indicatorConfigs = computed(() => [
  {
    key: 'dif' as SubIndicatorType,
    label: 'DIF 线',
    shortLabel: 'DIF',
    description: '快线（12日EMA - 26日EMA）',
    color: '#2962FF',
    visible: macdStore.visibility.dif,
  },
  {
    key: 'dea' as SubIndicatorType,
    label: 'DEA 线',
    shortLabel: 'DEA',
    description: '慢线/信号线（9日EMA）',
    color: '#FF6D00',
    visible: macdStore.visibility.dea,
  },
  {
    key: 'histogram' as SubIndicatorType,
    label: 'MACD 柱',
    shortLabel: '柱',
    description: '柱状图（DIF - DEA）',
    color: '#26a69a',
    visible: macdStore.visibility.histogram,
  },
  {
    key: 'zeroAxis' as SubIndicatorType,
    label: '零轴',
    shortLabel: '零轴',
    description: '多空分界线',
    color: '#666666',
    visible: macdStore.visibility.zeroAxis,
  },
  {
    key: 'priceLabel' as SubIndicatorType,
    label: '价格线',
    shortLabel: '价格',
    description: '收盘价连接线',
    color: '#2196F3',
    visible: macdStore.visibility.priceLabel,
  },
])

/**
 * 切换指标可见性
 */
function toggleIndicator(key: SubIndicatorType) {
  macdStore.toggleVisibility(key)
}
</script>

<template>
  <div class="sub-indicator-toggle">
    <div
      v-for="indicator in indicatorConfigs"
      :key="indicator.key"
      class="indicator-item"
      :class="{ active: indicator.visible }"
      @click="toggleIndicator(indicator.key)"
      role="switch"
      :aria-checked="indicator.visible"
      :aria-label="`切换显示 ${indicator.label}`"
      tabindex="0"
      @keydown.enter="toggleIndicator(indicator.key)"
      @keydown.space.prevent="toggleIndicator(indicator.key)"
    >
      <!-- 圆形复选框 -->
      <div class="toggle-checkbox" :class="{ checked: indicator.visible }">
        <div v-if="indicator.visible" class="check-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <path d="M5 12l5 5L20 7" />
          </svg>
        </div>
      </div>

      <!-- 颜色指示条 -->
      <div
        class="color-indicator"
        :style="{ backgroundColor: indicator.color }"
      />

      <!-- 标签 -->
      <div class="indicator-label">
        <span class="label-main">{{ indicator.shortLabel }}</span>
        <span class="label-desc">{{ indicator.description }}</span>
      </div>

      <!-- 可见性指示 -->
      <div class="visibility-indicator">
        {{ indicator.visible ? '显示' : '隐藏' }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.sub-indicator-toggle {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.indicator-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.indicator-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.indicator-item:focus {
  outline: none;
  border-color: #2196F3;
}

.indicator-item.active {
  background: rgba(33, 150, 243, 0.1);
}

/* 圆形复选框 */
.toggle-checkbox {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.toggle-checkbox.checked {
  border-color: #4CAF50;
  background: #4CAF50;
}

.check-icon {
  width: 12px;
  height: 12px;
  color: white;
}

.check-icon svg {
  width: 100%;
  height: 100%;
}

/* 颜色指示条 */
.color-indicator {
  width: 4px;
  height: 20px;
  border-radius: 2px;
  flex-shrink: 0;
  opacity: 0.5;
  transition: opacity 0.2s ease;
}

.indicator-item.active .color-indicator {
  opacity: 1;
}

/* 标签 */
.indicator-label {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.label-main {
  font-size: 13px;
  font-weight: 500;
  color: inherit;
}

.label-desc {
  font-size: 10px;
  opacity: 0.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 可见性指示 */
.visibility-indicator {
  font-size: 10px;
  opacity: 0.5;
  flex-shrink: 0;
}

.indicator-item.active .visibility-indicator {
  color: #4CAF50;
  opacity: 1;
}
</style>
