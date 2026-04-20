<script setup lang="ts">
import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { emaConfig } from '@/config/ema.config'

defineProps<{
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="emaConfig" :initial-case-id="initialCaseId" />
</template>
