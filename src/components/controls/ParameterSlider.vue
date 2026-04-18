<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: number
  min?: number
  max?: number
  step?: number
  label?: string
  unit?: string
}>(), {
  modelValue: 50,
  min: 0,
  max: 100,
  step: 1,
  label: '参数',
  unit: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

const percentage = computed(() => {
  return ((props.modelValue - props.min) / (props.max - props.min)) * 100
})

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', Number(target.value))
}
</script>

<template>
  <div class="parameter-slider">
    <div class="slider-header">
      <span class="label">{{ label }}</span>
      <span class="value">{{ modelValue }}{{ unit }}</span>
    </div>
    <div class="slider-track-container">
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        class="slider-input"
        @input="onInput"
      />
      <div class="slider-track">
        <div class="slider-fill" :style="{ width: percentage + '%' }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.parameter-slider {
  padding: 0.75rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.label {
  font-size: 0.875rem;
  color: #888;
}

.value {
  font-size: 0.875rem;
  font-weight: 600;
  color: #2196f3;
}

.slider-track-container {
  position: relative;
  height: 8px;
}

.slider-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.slider-track {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.slider-fill {
  height: 100%;
  background: linear-gradient(90deg, #2196f3, #21cbf3);
  border-radius: 4px;
  transition: width 0.1s;
}
</style>
