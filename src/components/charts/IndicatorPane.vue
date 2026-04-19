<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useChartStore } from '@/stores/chart.store'

const chartStore = useChartStore()
const indicators = ref(['MA5', 'MA10', 'MA20', 'MACD'])
const activeIndicators = ref<string[]>(['MA5', 'MA10'])

function toggleIndicator(name: string) {
  const index = activeIndicators.value.indexOf(name)
  if (index > -1) {
    activeIndicators.value.splice(index, 1)
  } else {
    activeIndicators.value.push(name)
  }
}
</script>

<template>
  <div class="indicator-pane">
    <div class="indicator-header">
      <span class="title">指标</span>
    </div>
    <div class="indicator-list">
      <button
        v-for="indicator in indicators"
        :key="indicator"
        :class="['indicator-btn', { active: activeIndicators.includes(indicator) }]"
        @click="toggleIndicator(indicator)"
      >
        {{ indicator }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.indicator-pane {
  background: var(--color-surface-container-lowest, #FFFFFF);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 8px 24px -4px rgba(25, 28, 30, 0.06);
}

.indicator-header {
  margin-bottom: 0.75rem;
}

.title {
  font-weight: 600;
  color: var(--color-text-secondary, #44474E);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.indicator-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.indicator-btn {
  padding: 0.375rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--color-surface-container-high, #E6E8EB);
  border: none;
  color: var(--color-text-secondary, #44474E);
}

.indicator-btn.active {
  background: rgba(0, 73, 219, 0.08);
  color: #0049DB;
}

.indicator-btn:hover {
  background: var(--color-surface-container-highest, #D1D3D6);
}
</style>
