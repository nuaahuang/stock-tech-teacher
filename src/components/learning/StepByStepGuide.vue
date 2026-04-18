<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  steps: Array<{
    title: string
    description: string
  }>
}>()

const currentStep = ref(0)

function nextStep() {
  currentStep.value++
}

function prevStep() {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}
</script>

<template>
  <div class="step-by-step-guide">
    <div class="step-indicators">
      <div
        v-for="(step, index) in steps"
        :key="index"
        :class="['step-indicator', {
          active: index === currentStep,
          completed: index < currentStep
        }]"
        @click="currentStep = index"
      >
        <span class="step-number">{{ index + 1 }}</span>
        <span class="step-label">{{ step.title }}</span>
      </div>
    </div>
    <div class="step-content">
      <div class="step-header">
        <h4 class="step-title">{{ steps[currentStep]?.title }}</h4>
        <span class="step-count">{{ currentStep + 1 }} / {{ steps.length }}</span>
      </div>
      <p class="step-description">{{ steps[currentStep]?.description }}</p>
      <div class="step-actions">
        <button
          class="step-btn prev"
          :disabled="currentStep === 0"
          @click="prevStep"
        >
          上一步
        </button>
        <button
          class="step-btn next"
          :disabled="currentStep === steps.length - 1"
          @click="nextStep"
        >
          下一步
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-by-step-guide {
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
}

.step-indicators {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  overflow-x: auto;
}

.step-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  color: #888;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.step-indicator:hover {
  background: rgba(255, 255, 255, 0.15);
}

.step-indicator.active {
  background: rgba(30, 144, 255, 0.2);
  color: #2196f3;
}

.step-indicator.completed {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.step-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.step-label {
  font-size: 0.875rem;
  font-weight: 500;
}

.step-content {
  padding: 1rem;
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.step-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #e0e0e0;
}

.step-count {
  font-size: 0.875rem;
  color: #888;
}

.step-description {
  color: #b0b0b0;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.step-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.step-btn {
  padding: 0.5rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.step-btn.prev {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #888;
}

.step-btn.prev:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, 0.4);
  color: #e0e0e0;
}

.step-btn.next {
  background: #2196f3;
  border: none;
  color: white;
}

.step-btn.next:hover:not(:disabled) {
  background: #1976d2;
}

.step-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
