<script setup lang="ts">
/**
 * 子指标开关组件
 * 控制 DIF 线、DEA 线、MACD 柱、零轴、价格标签的显示/隐藏
 */

import { computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import type { SubIndicatorType } from '@/core/macd/types'

const macdStore = useMacdStore()

const indicatorConfigs = computed(() => [
  {
    key: 'dif' as SubIndicatorType,
    label: 'DIF',
    color: '#58a6ff',
    visible: macdStore.visibility.dif,
  },
  {
    key: 'dea' as SubIndicatorType,
    label: 'DEA',
    color: '#f0883e',
    visible: macdStore.visibility.dea,
  },
  {
    key: 'histogram' as SubIndicatorType,
    label: '柱',
    color: '#3fb950',
    visible: macdStore.visibility.histogram,
  },
  {
    key: 'zeroAxis' as SubIndicatorType,
    label: '零轴',
    color: '#8b949e',
    visible: macdStore.visibility.zeroAxis,
  },
  {
    key: 'priceLabel' as SubIndicatorType,
    label: '价格',
    color: '#58a6ff',
    visible: macdStore.visibility.priceLabel,
  },
])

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
      <!-- 开关指示点 -->
      <div class="toggle-dot" :class="{ on: indicator.visible }" :style="{ '--dot-color': indicator.color }" />

      <!-- 标签 -->
      <span class="indicator-label">{{ indicator.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.sub-indicator-toggle {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.indicator-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  background: rgba(22, 27, 34, 0.6);
  border: 1px solid rgba(48, 54, 61, 0.4);
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.indicator-item:hover {
  background: rgba(22, 27, 34, 0.9);
}

.indicator-item.active {
  border-color: rgba(88, 166, 255, 0.2);
  background: rgba(22, 27, 34, 0.9);
}

.indicator-item:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.3);
}

.toggle-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(139, 148, 158, 0.3);
  transition: all 0.15s;
}

.toggle-dot.on {
  background: var(--dot-color);
  box-shadow: 0 0 6px color-mix(in srgb, var(--dot-color) 40%, transparent);
}

.indicator-label {
  font-size: 11px;
  font-weight: 500;
  color: #8b949e;
}

.indicator-item.active .indicator-label {
  color: #c9d1d9;
}
</style>
