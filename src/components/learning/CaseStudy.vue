<script setup lang="ts">
defineProps<{
  title?: string
  difficulty?: 'easy' | 'medium' | 'hard'
}>()
</script>

<template>
  <div :class="['case-study', difficulty]">
    <div class="case-header">
      <span class="case-badge">{{ difficulty || 'medium' }}</span>
      <h3 class="case-title">{{ title || '案例分析' }}</h3>
    </div>
    <div class="case-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.case-study {
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  border-left: 4px solid #888;
}

.case-study.easy {
  border-left-color: #4caf50;
}

.case-study.medium {
  border-left-color: #ff9800;
}

.case-study.hard {
  border-left-color: #f44336;
}

.case-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.case-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.case-study.easy .case-badge {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.case-study.medium .case-badge {
  background: rgba(255, 152, 0, 0.2);
  color: #ff9800;
}

.case-study.hard .case-badge {
  background: rgba(244, 67, 54, 0.2);
  color: #f44336;
}

.case-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #e0e0e0;
}

.case-content {
  color: #b0b0b0;
  line-height: 1.6;
}
</style>
