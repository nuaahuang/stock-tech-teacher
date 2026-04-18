<script setup lang="ts">
import { ref } from 'vue'

const intervals = [
  { value: '1m', label: '1分钟' },
  { value: '5m', label: '5分钟' },
  { value: '15m', label: '15分钟' },
  { value: '1h', label: '1小时' },
  { value: '1D', label: '日线' },
  { value: '1W', label: '周线' },
]

const activeInterval = ref('1D')

function selectInterval(value: string) {
  activeInterval.value = value
}
</script>

<template>
  <div class="timeframe-bar">
    <button
      v-for="item in intervals"
      :key="item.value"
      :class="['timeframe-btn', { active: activeInterval === item.value }]"
      @click="selectInterval(item.value)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.timeframe-bar {
  display: flex;
  gap: 0.25rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.timeframe-btn {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: transparent;
  border: none;
  color: #888;
}

.timeframe-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.timeframe-btn.active {
  background: rgba(30, 144, 255, 0.2);
  color: #2196f3;
}
</style>
