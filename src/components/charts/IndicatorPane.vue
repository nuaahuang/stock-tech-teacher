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
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 1rem;
}

.indicator-header {
  margin-bottom: 0.75rem;
}

.title {
  font-weight: 600;
  color: #888;
  font-size: 0.875rem;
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
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #888;
}

.indicator-btn.active {
  background: rgba(30, 144, 255, 0.2);
  border-color: #2196f3;
  color: #2196f3;
}

.indicator-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
