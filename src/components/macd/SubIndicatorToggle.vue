<script setup lang="ts">
/**
 * 子指标开关组件
 * 设计规范: 分析工坊 v2.0 — chip 样式, 发光指示, 幽灵边框
 */

import { computed } from 'vue'
import { useMacdStore } from '@/stores/macd.store'
import type { SubIndicatorType } from '@/core/macd/types'

const macdStore = useMacdStore()

const indicatorConfigs = computed(() => [
  {
    key: 'dif' as SubIndicatorType,
    label: 'DIF',
    color: '#2962FF',
    visible: macdStore.visibility.dif,
  },
  {
    key: 'dea' as SubIndicatorType,
    label: 'DEA',
    color: '#E65100',
    visible: macdStore.visibility.dea,
  },
  {
    key: 'histogram' as SubIndicatorType,
    label: 'HIST',
    color: '#2E7D32',
    visible: macdStore.visibility.histogram,
  },
  {
    key: 'zeroAxis' as SubIndicatorType,
    label: 'ZERO',
    color: '#44474E',
    visible: macdStore.visibility.zeroAxis,
  },
  {
    key: 'priceLabel' as SubIndicatorType,
    label: 'PRICE',
    color: '#2962FF',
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
      <!-- 发光指示点 -->
      <div class="toggle-dot" :class="{ on: indicator.visible }" :style="{ '--dot-color': indicator.color }" />

      <!-- 标签: 全大写 -->
      <span class="indicator-label">{{ indicator.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.sub-indicator-toggle {
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;
  --surface-container-highest: #D1D3D6;
  --primary: #0049DB;
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.indicator-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  background: var(--surface-container-lowest);
  /* 幽灵边框: 20% outline_variant */
  border: 1px solid color-mix(in srgb, var(--outline-variant) 20%, transparent);
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.indicator-item:hover {
  background: var(--surface-container-highest);
  border-color: transparent;
}

.indicator-item.active {
  border-color: color-mix(in srgb, var(--primary) 20%, transparent);
  background: var(--surface-container-lowest);
}

.indicator-item:focus {
  outline: none;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 30%, transparent);
}

/* 发光指示点 */
.toggle-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--outline-variant) 30%, transparent);
  transition: all 0.15s;
}

.toggle-dot.on {
  background: var(--dot-color);
  box-shadow: 0 0 8px color-mix(in srgb, var(--dot-color) 35%, transparent);
}

/* 全大写标签 */
.indicator-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--on-surface-variant);
  font-family: 'Inter', sans-serif;
}

.indicator-item.active .indicator-label {
  color: var(--on-surface);
}
</style>
