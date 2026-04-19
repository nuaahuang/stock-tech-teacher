import { ref, computed } from 'vue';
import type { NavigationConfig, SidebarGroup, SidebarItem } from '@/types/navigation';

export function useNavigation() {
  const navConfig = ref<NavigationConfig | null>(null);
  const activeNavId = ref<string>('');
  const activeItemId = ref<string>('');
  const isLoading = ref(true);
  const error = ref<string | null>(null);

  // 当前一级导航项
  const currentNav = computed(() => {
    return navConfig.value?.navItems.find((item) => item.id === activeNavId.value);
  });

  // 当前侧边栏分组
  const currentSidebarGroups = computed<SidebarGroup[]>(() => {
    if (!navConfig.value || !activeNavId.value) return [];
    return navConfig.value.sidebarData[activeNavId.value] || [];
  });

  // 当前二级项
  const currentItem = computed<SidebarItem | undefined>(() => {
    for (const group of currentSidebarGroups.value) {
      const item = group.items.find((i) => i.id === activeItemId.value);
      if (item) return item;
    }
    return undefined;
  });

  // 当前内容标题
  const contentTitle = computed(() => {
    if (currentItem.value) {
      return currentItem.value.label;
    }
    return '';
  });

  // 加载导航配置
  async function loadConfig() {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await fetch('/data/navigation.json');
      if (!response.ok) {
        throw new Error(`Failed to load navigation config: ${response.status}`);
      }
      const data: NavigationConfig = await response.json();
      navConfig.value = data;

      // 设置默认选中项
      if (data.navItems.length > 0) {
        activeNavId.value = data.navItems[0].id;
        // 默认选中第一个二级项
        const defaultSidebar = data.sidebarData[data.navItems[0].id];
        if (defaultSidebar && defaultSidebar.length > 0 && defaultSidebar[0].items.length > 0) {
          activeItemId.value = defaultSidebar[0].items[0].id;
        }
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Unknown error';
      console.error('Failed to load navigation config:', e);
    } finally {
      isLoading.value = false;
    }
  }

  // 切换一级导航
  function setActiveNav(id: string) {
    if (activeNavId.value === id) return;

    activeNavId.value = id;
    // 切换到该模块的第一个二级项
    const groups = navConfig.value?.sidebarData[id];
    if (groups && groups.length > 0 && groups[0].items.length > 0) {
      activeItemId.value = groups[0].items[0].id;
    } else {
      activeItemId.value = '';
    }
  }

  // 切换二级项
  function setActiveItem(id: string) {
    activeItemId.value = id;
  }

  return {
    // State
    navConfig,
    activeNavId,
    activeItemId,
    isLoading,
    error,
    // Getters
    currentNav,
    currentSidebarGroups,
    currentItem,
    contentTitle,
    // Actions
    loadConfig,
    setActiveNav,
    setActiveItem,
  };
}
