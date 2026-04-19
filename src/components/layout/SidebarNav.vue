<script setup lang="ts">
import { ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import type { SidebarGroup } from '@/types/navigation';

interface Props {
  groups: SidebarGroup[];
  activeItemId: string;
  collapsed?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
});

const emit = defineEmits<{
  (e: 'item-change', id: string): void;
  (e: 'toggle-collapse'): void;
}>();

// 分组展开状态
const expandedGroups = ref<Record<string, boolean>>({});

// 初始化时展开所有分组
watch(
  () => props.groups,
  (newGroups) => {
    const newExpanded: Record<string, boolean> = {};
    newGroups.forEach((group) => {
      newExpanded[group.title] = true;
    });
    expandedGroups.value = newExpanded;
  },
  { immediate: true }
);

function toggleGroup(title: string) {
  expandedGroups.value[title] = !expandedGroups.value[title];
}

function handleItemClick(id: string) {
  emit('item-change', id);
}

function handleToggleCollapse() {
  emit('toggle-collapse');
}

// 计算每个分组的 items 容器高度
function getItemsStyle(group: SidebarGroup) {
  if (expandedGroups.value[group.title]) {
    return { maxHeight: `${group.items.length * 44}px` };
  }
  return { maxHeight: '0px' };
}
</script>

<template>
  <aside class="app-sidebar" :class="{ collapsed }">
    <!-- 折叠按钮 -->
    <div class="sidebar-header">
      <button class="sidebar-toggle" @click="handleToggleCollapse">
        <Icon :icon="collapsed ? 'carbon:chevron-right' : 'carbon:chevron-left'" class="w-4 h-4" />
      </button>
    </div>

    <!-- 菜单内容 -->
    <div class="sidebar-content">
      <div v-for="group in groups" :key="group.title" class="sidebar-group">
        <!-- 分组标题 -->
        <div
          class="sidebar-group-title"
          @click="toggleGroup(group.title)"
        >
          <span>{{ group.title }}</span>
          <span
            class="sidebar-group-arrow w-3 h-3"
            :class="{ expanded: expandedGroups[group.title] }"
          >
            <Icon icon="carbon:chevron-down" />
          </span>
        </div>

        <!-- 菜单项列表 -->
        <div
          class="sidebar-items"
          :class="{ collapsed: !expandedGroups[group.title] }"
          :style="getItemsStyle(group)"
        >
          <div
            v-for="item in group.items"
            :key="item.id"
            class="sidebar-item"
            :class="{ active: item.id === activeItemId }"
            :title="collapsed ? item.label : undefined"
            @click="handleItemClick(item.id)"
          >
            <span class="sidebar-item-icon">
              <Icon
                v-if="item.icon"
                :icon="item.icon"
                style="font-size: 17px;"
              />
              <Icon v-else icon="carbon:chart-line" style="font-size: 16px;" class="text-primary" />
            </span>
            <span class="sidebar-item-label">{{ item.label }}</span>
            <span class="sidebar-item-arrow w-4 h-4">
              <Icon icon="carbon:chevron-right" />
            </span>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>
