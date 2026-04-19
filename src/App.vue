<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useNavigation } from '@/composables/useNavigation';
import AppHeader from '@/components/layout/AppHeader.vue';
import SidebarNav from '@/components/layout/SidebarNav.vue';
import MainContent from '@/components/layout/MainContent.vue';
import SimulationWatermark from '@/components/common/SimulationWatermark.vue';
import '@/styles/layout.css';

const {
  navConfig,
  activeNavId,
  activeItemId,
  isLoading,
  error,
  currentNav,
  currentSidebarGroups,
  contentTitle,
  loadConfig,
  setActiveNav,
  setActiveItem,
} = useNavigation();

// 侧边栏折叠状态
const sidebarCollapsed = ref(false);
const mobileSidebarOpen = ref(false);

// 响应式检测
const isMobile = ref(false);

function checkMobile() {
  isMobile.value = window.innerWidth < 1024;
}

onMounted(() => {
  loadConfig();
  checkMobile();
  window.addEventListener('resize', checkMobile);
});

function handleNavChange(id: string) {
  setActiveNav(id);
  // 移动端切换导航后关闭侧边栏
  if (isMobile.value) {
    mobileSidebarOpen.value = false;
  }
}

function handleItemChange(id: string) {
  setActiveItem(id);
}

function toggleSidebarCollapse() {
  if (isMobile.value) {
    mobileSidebarOpen.value = !mobileSidebarOpen.value;
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  }
}

// 布局类名
const layoutClass = computed(() => ({
  'app-layout': true,
  'sidebar-collapsed': !isMobile.value && sidebarCollapsed.value,
}));
</script>

<template>
  <div>
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-container" style="min-height: 100vh; display: flex; align-items: center; justify-content: center;">
      <div class="loading-spinner"></div>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="loading-container" style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;">
      <span class="text-4xl text-red-500"><span i-carbon-warning-alt></span></span>
      <p class="text-gray-500">加载失败: {{ error }}</p>
    </div>

    <!-- 主布局 -->
    <div v-else :class="layoutClass">
      <!-- 顶部导航 -->
      <AppHeader
        :nav-items="navConfig?.navItems || []"
        :active-nav-id="activeNavId"
        :system-name="navConfig?.systemName || '股票技术教学'"
        :logo-text="navConfig?.logo?.text || 'ST'"
        @nav-change="handleNavChange"
      />

      <!-- 侧边栏 -->
      <div
        class="app-sidebar-wrapper"
        :class="{ 'mobile-overlay': isMobile && mobileSidebarOpen }"
      >
        <div
          v-if="isMobile && mobileSidebarOpen"
          class="sidebar-overlay"
          @click="mobileSidebarOpen = false"
        ></div>
        <SidebarNav
          :groups="currentSidebarGroups"
          :active-item-id="activeItemId"
          :collapsed="!isMobile && sidebarCollapsed"
          :class="{ 'mobile-open': mobileSidebarOpen }"
          @item-change="handleItemChange"
          @toggle-collapse="toggleSidebarCollapse"
        />
      </div>

      <!-- 移动端菜单按钮 -->
      <button
        v-if="isMobile"
        class="mobile-menu-btn"
        @click="mobileSidebarOpen = !mobileSidebarOpen"
      >
        <span :class="[mobileSidebarOpen ? 'i-carbon-close' : 'i-carbon-menu', 'w-5', 'h-5']"></span>
      </button>

      <!-- 主内容区 -->
      <MainContent
        :active-nav-id="activeNavId"
        :active-item-id="activeItemId"
        :nav-label="currentNav?.label"
        :content-title="contentTitle"
      />
    </div>

    <!-- 水印 -->
    <SimulationWatermark />
  </div>
</template>

<style>
/* 移动端覆盖层 */
.mobile-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: calc(var(--z-sidebar) - 1);
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
  display: none;
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  border: none;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  z-index: calc(var(--z-overlay) - 1);
  align-items: center;
  justify-content: center;
}

@media (max-width: 1023px) {
  .mobile-menu-btn {
    display: flex;
  }
}

/* 响应式布局 */
@media (max-width: 1023px) {
  .app-layout {
    grid-template-columns: 1fr !important;
    grid-template-areas:
      "header"
      "main" !important;
  }

  .app-sidebar-wrapper {
    position: fixed;
    top: var(--header-height);
    left: 0;
    bottom: 0;
    z-index: var(--z-sidebar);
  }

  .app-sidebar {
    position: relative;
    transform: translateX(-100%);
    transition: transform var(--transition-normal);
  }

  .app-sidebar.mobile-open {
    transform: translateX(0);
  }
}
</style>
