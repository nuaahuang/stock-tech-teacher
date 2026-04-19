# 002 - 主页框架搭建 执行计划

---

## 阶段一：数据层准备

### 1.1 创建导航配置 JSON

**文件**：`public/data/navigation.json`

**内容**：
- 系统名称和 Logo 配置
- 一级导航项（指标/形态/筹码/因子/缠论）
- 各模块的二级侧边栏数据

**交付物**：结构完整的导航配置 JSON

### 1.2 创建导航组合式函数

**文件**：`src/composables/useNavigation.ts`

**职责**：
- 使用 `fetch` 异步加载 JSON 配置
- 管理导航状态（activeNavId, activeItemId）
- 组件内部状态管理，无需 Pinia

**接口**：
```typescript
export function useNavigation() {
  const navConfig = ref<NavigationConfig | null>(null);
  const activeNavId = ref<string>('');
  const activeItemId = ref<string>('');
  const isLoading = ref(true);

  async function loadConfig() { ... }
  function setActiveNav(id: string) { ... }
  function setActiveItem(id: string) { ... }

  return { navConfig, activeNavId, activeItemId, isLoading, loadConfig, setActiveNav, setActiveItem };
}
```

---

## 阶段二：布局组件开发

### 1.3 AppHeader.vue

**职责**：顶部导航栏
- 渲染 Logo 和系统名称
- 渲染一级导航标签（从 JSON 读取）
- 管理当前选中的一级标签状态
- 响应点击事件，通知父组件切换

**Props**：
```typescript
interface Props {
  navItems: NavItem[];
  activeNavId: string;
}
```

**Events**：
- `nav-change(id: string)`: 一级标签切换

### 1.4 SidebarNav.vue

**职责**：左侧侧边栏
- 根据当前选中的一级标签加载对应的二级目录
- 渲染分组标题和菜单项
- 管理当前选中的二级项状态
- 支持整个侧边栏折叠/展开
- 支持分组独立展开/折叠

**Props**：
```typescript
interface Props {
  groups: SidebarGroup[];
  activeItemId: string;
  collapsed: boolean;           // 整个侧边栏是否折叠
}
```

**Events**：
- `item-change(id: string)`: 二级项切换
- `toggle-collapse()`: 切换整个侧边栏折叠状态

**内部状态**：
```typescript
// 分组展开状态（key: groupTitle, value: isExpanded）
const expandedGroups = ref<Record<string, boolean>>({});
```

### 1.5 MainContent.vue

**职责**：右侧主内容区
- 接收当前选中的一级+二级项作为 props
- 根据状态显示欢迎页或对应教学模块

**Props**：
```typescript
interface Props {
  activeNavId: string;
  activeItemId: string;
  contentTitle?: string;
}
```

### 1.6 WelcomePage.vue

**职责**：欢迎页组件
- 显示引导语和功能概览
- 提示用户选择左侧菜单开始学习

**内容**：
- 标题："欢迎使用股票技术教学平台"
- 副标题/引导语
- 功能卡片（可选）：指标学习、形态识别、筹码分析等
- 装饰性图表图标（占位）

---

## 阶段三：状态管理与集成

### 1.7 App.vue 整合

**职责**：
- 使用 `useNavigation` 组合式函数管理状态
- 组合布局组件
- 协调状态传递
- 管理侧边栏折叠状态

**State**：
```typescript
{
  activeNavId: string;      // 当前一级标签 ID
  activeItemId: string;      // 当前二级项 ID
  navConfig: NavConfig;      // 导航配置（从 JSON 加载）
  sidebarCollapsed: boolean; // 侧边栏折叠状态
}
```

**布局逻辑**：
- 桌面端：侧边栏折叠后变为图标模式（宽度缩至 64px）
- 移动端：侧边栏折叠后变为抽屉式 overlay

---

## 阶段四：样式与响应式

### 1.8 布局样式

**文件**：`src/styles/layout.css`

**内容**：
- CSS 变量定义（颜色、间距）
- 三屏框架布局（Grid）
- 响应式断点样式
- 动画过渡效果

---

## 阶段五：验证与调整

### 1.9 自检清单

- [ ] JSON 数据正确加载
- [ ] 一级/二级标签切换正常
- [ ] 选中状态正确显示
- [ ] 响应式布局适配
- [ ] 无 console 警告/错误

---

## 预估工时

| 阶段 | 任务 | 预估 |
|------|------|------|
| 1 | 数据层准备 | 0.5h |
| 2 | 布局组件开发 | 2h |
| 3 | 状态管理 | 1h |
| 4 | 样式 | 1h |
| 5 | 验证 | 0.5h |
| **总计** | | **5h** |

---

## 依赖关系

- 依赖 `001-setup-chart-foundation` 项目的 UI 规范
- 后续功能（图表教学）依赖此框架完成
