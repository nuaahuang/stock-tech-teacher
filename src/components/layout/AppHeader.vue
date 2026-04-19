<script setup lang="ts">
import { Icon } from '@iconify/vue';
import type { NavItem } from '@/types/navigation';

interface Props {
  navItems: NavItem[];
  activeNavId: string;
  systemName?: string;
  logoText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  systemName: '股票技术教学',
  logoText: 'ST',
});

const emit = defineEmits<{
  (e: 'nav-change', id: string): void;
}>();

function handleNavClick(id: string) {
  emit('nav-change', id);
}
</script>

<template>
  <header class="app-header">
    <!-- 品牌 -->
    <div class="header-brand">
      <div class="header-logo">{{ logoText }}</div>
      <span class="header-title">{{ systemName }}</span>
    </div>

    <!-- 一级导航 -->
    <nav class="header-nav">
      <div
        v-for="item in navItems"
        :key="item.id"
        class="header-nav-item"
        :class="{ active: item.id === activeNavId }"
        @click="handleNavClick(item.id)"
      >
        <Icon v-if="item.icon" :icon="item.icon" class="w-4 h-4" />
        {{ item.label }}
      </div>
    </nav>
  </header>
</template>
