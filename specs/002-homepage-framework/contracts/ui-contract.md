# 002 - 主页框架 UI 契约

---

## 概述

本契约定义了主页框架组件的接口规范，确保各组件间正确通信。

---

## 1. 组件接口契约

### 1.1 AppHeader.vue

```typescript
// Props
interface Props {
  /** 导航配置 */
  navItems: NavItem[];
  /** 当前激活的一级导航 ID */
  activeNavId: string;
}

// Events
interface Emits {
  (e: 'nav-change', id: string): void;
}

// 契约要求
// - 接收 navItems 渲染一级导航
// - 接收 activeNavId 显示当前选中状态
// - 点击时触发 nav-change 事件
```

### 1.2 SidebarNav.vue

```typescript
// Props
interface Props {
  /** 侧边栏分组数据 */
  groups: SidebarGroup[];
  /** 当前激活的二级项 ID */
  activeItemId: string;
}

// Events
interface Emits {
  (e: 'item-change', id: string): void;
}

// 契约要求
// - 接收 groups 渲染分组和菜单项
// - 接收 activeItemId 显示当前选中状态
// - 点击时触发 item-change 事件
```

### 1.3 MainContent.vue

```typescript
// Props
interface Props {
  /** 当前一级导航 ID */
  activeNavId: string;
  /** 当前二级项 ID */
  activeItemId: string;
  /** 可选：显示标题 */
  contentTitle?: string;
}

// Slots
interface Slots {
  // 默认插槽：预留图表教学区域
  default?: () => VNode;
}

// 契约要求
// - 作为占位容器，预留内容区域
// - 可接收 contentTitle 显示当前选中内容
// - 支持插槽扩展后续功能
```

### 1.4 App.vue（根组件）

```typescript
// 职责
// - 加载导航配置 JSON
// - 管理全局布局状态
// - 组合子组件
// - 协调状态传递

// 状态流
App (状态所有者)
  ├── AppHeader
  │     └── nav-change → 更新 activeNavId
  ├── SidebarNav
  │     └── item-change → 更新 activeItemId
  └── MainContent
        └── (props: activeNavId, activeItemId)
```

---

## 2. 数据流契约

```
用户点击一级标签
        ↓
AppHeader 触发 'nav-change'
        ↓
App 更新 activeNavId
        ↓
根据 activeNavId 查找对应的 sidebarData
        ↓
SidebarNav 接收新的 groups
        ↓
UI 更新显示

用户点击二级项
        ↓
SidebarNav 触发 'item-change'
        ↓
App 更新 activeItemId
        ↓
MainContent 接收新的 activeItemId
        ↓
UI 更新显示
```

---

## 3. 状态管理契约

### LayoutStore (Pinia)

```typescript
interface LayoutState {
  /** 当前一级导航 ID */
  activeNavId: string;
  /** 当前二级项 ID */
  activeItemId: string;
  /** 导航配置 */
  navConfig: NavigationConfig | null;
  /** 加载状态 */
  isLoading: boolean;
}

interface LayoutActions {
  /** 加载导航配置 */
  loadNavConfig(): Promise<void>;
  /** 设置当前一级导航 */
  setActiveNav(id: string): void;
  /** 设置当前二级项 */
  setActiveItem(id: string): void;
}

interface LayoutGetters {
  /** 获取当前一级导航项 */
  currentNav: NavItem | undefined;
  /** 获取当前二级项 */
  currentItem: SidebarItem | undefined;
  /** 获取当前侧边栏分组 */
  currentSidebarGroups: SidebarGroup[];
  /** 获取当前内容标题 */
  currentContentTitle: string;
}
```

---

## 4. 样式契约

### 布局变量

```css
:root {
  /* 布局尺寸 */
  --header-height: 64px;
  --sidebar-width: 240px;

  /* 颜色（遵循 UI 规范） */
  --color-primary: #2563EB;
  --color-text-primary: #111827;
  --color-text-secondary: #6B7280;
  --color-border: #E5E7EB;
  --color-bg: #F9FAFB;
  --color-surface: #FFFFFF;
}
```

### 布局结构

```
┌────────────────────────────────────────────────────┐
│  AppHeader (height: var(--header-height))         │
├──────────┬─────────────────────────────────────────┤
│          │                                         │
│ Sidebar  │           MainContent                  │
│  (240px) │           (flex: 1)                    │
│          │                                         │
└──────────┴─────────────────────────────────────────┘
```

---

## 5. 响应式契约

| 断点 | 侧边栏行为 | 导航栏行为 |
|------|-----------|-----------|
| ≥1024px | 显示，固定宽度 | 完整显示所有标签 |
| 768-1023px | 折叠为抽屉 | 保持显示 |
| <768px | 隐藏，可通过按钮展开 | 折叠为汉堡菜单 |

---

## 6. 事件契约

| 事件名 | 发起组件 | 参数 | 说明 |
|--------|----------|------|------|
| `nav-change` | AppHeader | `id: string` | 一级导航切换 |
| `item-change` | SidebarNav | `id: string` | 二级项切换 |

---

## 7. 插槽契约

| 插槽名 | 位置 | 说明 |
|--------|------|------|
| `default` | MainContent | 预留图表教学区内容 |
| `header-extra` | AppHeader | 右侧额外区域（如搜索框） |
