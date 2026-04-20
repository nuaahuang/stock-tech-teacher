<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue';
import WelcomePage from '@/components/common/WelcomePage.vue';

// 动态导入页面组件
const MacdTeachingPage = defineAsyncComponent(() => 
  import('@/components/macd/MacdTeachingPage.vue')
);
const MaPage = defineAsyncComponent(() => 
  import('@/components/ma/MaPage.vue')
);
const EmaPage = defineAsyncComponent(() => 
  import('@/components/ema/EmaPage.vue')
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
  ma: MaPage,
  ema: EmaPage,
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
    <div class="main-content main-content--fullpage">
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
