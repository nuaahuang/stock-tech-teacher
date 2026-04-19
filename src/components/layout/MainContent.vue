<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue';
import WelcomePage from '@/components/common/WelcomePage.vue';

// 动态导入页面组件
const MacdTeachingPage = defineAsyncComponent(() => 
  import('@/components/macd/MacdTeachingPage.vue')
);

interface Props {
  activeNavId: string;
  activeItemId: string;
  navLabel?: string;
  contentTitle?: string;
}

const props = defineProps<Props>();

// 页面组件映射
const pageComponents: Record<string, any> = {
  macd: MacdTeachingPage,
  // 其他页面可以继续添加
};

// 当前应该显示的页面组件
const currentPageComponent = computed(() => {
  return pageComponents[props.activeItemId] || null;
});

// 是否显示欢迎页（没有选中具体项时）
const showWelcome = computed(() => !props.contentTitle || !currentPageComponent.value);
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
      <template v-else-if="currentPageComponent">
        <suspense>
          <component :is="currentPageComponent" :key="activeItemId" />
          <template #fallback>
            <div class="loading-container" style="min-height: 100vh; display: flex; align-items: center; justify-content: center;">
              <div class="loading-spinner"></div>
            </div>
          </template>
        </suspense>
      </template>
    </div>
  </main>
</template>
