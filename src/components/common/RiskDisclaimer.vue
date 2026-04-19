<script setup lang="ts">
const disclaimerText = '市场有风险，投资需谨慎'
</script>

<template>
  <div class="risk-disclaimer">
    <span class="icon">⚠️</span>
    <span class="text">{{ disclaimerText }}</span>
  </div>
</template>

<style scoped>
.risk-disclaimer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--color-surface-container-low, #F2F4F7);
  color: #9E3500;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  z-index: 9999;
  font-family: 'Inter', sans-serif;
}

.icon {
  font-size: 1rem;
}

.text {
  font-weight: 500;
}
</style>
