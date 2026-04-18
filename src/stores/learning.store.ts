import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type DifficultyLevel = 'beginner' | 'intermediate' | 'expert'
export type LearningStep = 'intro' | 'concept' | 'example' | 'exercise' | 'summary'

export interface LearningProgress {
  step: LearningStep
  completed: boolean
  score?: number
}

export const useLearningStore = defineStore('learning', () => {
  const difficultyLevel = ref<DifficultyLevel>('beginner')
  const currentStep = ref<LearningStep>('intro')
  const completedSteps = ref<LearningStep[]>([])
  const isGuidedMode = ref(true)

  const stepProgress = computed((): LearningProgress => ({
    step: currentStep.value,
    completed: completedSteps.value.includes(currentStep.value),
  }))

  const availableSteps = computed<LearningStep[]>(() => {
    switch (difficultyLevel.value) {
      case 'beginner':
        return ['intro', 'concept', 'example', 'summary']
      case 'intermediate':
        return ['intro', 'concept', 'example', 'exercise', 'summary']
      case 'expert':
        return ['concept', 'example', 'exercise', 'summary']
      default:
        return ['intro', 'concept', 'example', 'summary']
    }
  })

  function setDifficulty(level: DifficultyLevel) {
    difficultyLevel.value = level
    currentStep.value = 'intro'
  }

  function goToStep(step: LearningStep) {
    if (availableSteps.value.includes(step)) {
      currentStep.value = step
    }
  }

  function completeStep(step: LearningStep) {
    if (!completedSteps.value.includes(step)) {
      completedSteps.value.push(step)
    }
  }

  function toggleGuidedMode() {
    isGuidedMode.value = !isGuidedMode.value
  }

  function resetProgress() {
    completedSteps.value = []
    currentStep.value = 'intro'
  }

  return {
    difficultyLevel,
    currentStep,
    completedSteps,
    isGuidedMode,
    stepProgress,
    availableSteps,
    setDifficulty,
    goToStep,
    completeStep,
    toggleGuidedMode,
    resetProgress,
  }
})
