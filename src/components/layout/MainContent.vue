<script setup lang="ts">
import { computed } from 'vue';
import WelcomePage from '@/components/common/WelcomePage.vue';

interface Props {
  activeNavId: string;
  activeItemId: string;
  navLabel?: string;
  contentTitle?: string;
}

const props = defineProps<Props>();

// 是否显示欢迎页（没有选中具体项时）
const showWelcome = computed(() => !props.contentTitle);
</script>

<template>
  <main class="app-main">
    <div v-if="contentTitle" class="main-header">
      <div class="main-title-group">
        <h1 class="main-title">{{ contentTitle }}</h1>
        <div class="main-breadcrumb">
          <a href="#">{{ navLabel || '首页' }}</a>
          <span class="main-breadcrumb-sep">/</span>
          <span>{{ contentTitle }}</span>
        </div>
      </div>
    </div>

    <div class="main-content">
      <WelcomePage v-if="showWelcome" />
      <slot v-else />
    </div>
  </main>
</template>
