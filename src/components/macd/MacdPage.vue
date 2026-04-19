<script setup lang="ts">
/**
 * MACD 指标教学页面
 * 使用通用 IndicatorPage 框架
 */

import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { macdConfig } from '@/config/macd.config'

defineProps<{
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="macdConfig" :initial-case-id="initialCaseId" />
</template>
