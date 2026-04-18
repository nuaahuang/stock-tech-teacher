<script setup lang="ts">
const watermarkText = '模拟数据，仅供教学使用'
</script>

<template>
  <div class="simulation-watermark" aria-hidden="true">
    <span class="watermark-text">{{ watermarkText }}</span>
    <span class="watermark-text">{{ watermarkText }}</span>
    <span class="watermark-text">{{ watermarkText }}</span>
    <span class="watermark-text">{{ watermarkText }}</span>
  </div>
</template>

<style scoped>
.simulation-watermark {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
  pointer-events: none;
  z-index: 1;
  opacity: 0.1;
}

.watermark-text {
  font-size: 1.5rem;
  font-weight: 700;
  color: #666;
  white-space: nowrap;
  user-select: none;
}
</style>
