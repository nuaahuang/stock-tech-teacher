<script setup lang="ts">
/**
 * MA 移动平均线指标教学页面入口
 * 使用通用 IndicatorPage 框架
 */

import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { maConfig } from '@/config/ma.config'

defineProps<{
  /** 初始案例 ID（可选） */
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="maConfig" :initial-case-id="initialCaseId" />
</template>
