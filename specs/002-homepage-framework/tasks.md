# 002 - 主页框架 任务清单

---

## 任务总览

| # | 任务 | 状态 | 优先级 |
|---|------|------|--------|
| 1 | 创建导航配置 JSON | - | P0 |
| 2 | 创建 TypeScript 类型定义 | - | P0 |
| 3 | 创建 useNavigation composable | - | P0 |
| 4 | 创建布局样式（CSS 变量） | - | P0 |
| 5 | 开发 AppHeader.vue | - | P0 |
| 6 | 开发 SidebarNav.vue（含折叠） | - | P0 |
| 7 | 开发 MainContent.vue | - | P0 |
| 8 | 开发 WelcomePage.vue | - | P0 |
| 9 | 整合 App.vue | - | P0 |
| 10 | 响应式适配（抽屉式侧边栏） | - | P1 |
| 11 | 自检与验证 | - | P1 |

---

## 详细任务

### T1: 创建导航配置 JSON

**文件**: `public/data/navigation.json`

**内容**:
- [ ] systemName: "股票技术教学"
- [ ] logo 配置
- [ ] navItems: 5个一级标签
- [ ] sidebarData: 各模块的二级目录

**验收**:
- JSON 语法正确
- 类型与 TypeScript 定义匹配

---

### T2: 创建 TypeScript 类型定义

**文件**: `src/types/navigation.ts`

**内容**:
- [ ] NavigationConfig 接口
- [ ] NavItem 接口
- [ ] SidebarGroup 接口
- [ ] SidebarItem 接口

**验收**:
- 所有字段可选性正确
- 与 JSON 结构完全对应

---

### T3: 创建 useNavigation composable

**文件**: `src/composables/useNavigation.ts`

**内容**:
- [ ] 使用 fetch 加载 JSON 配置
- [ ] 管理 activeNavId, activeItemId 状态
- [ ] 提供 loadConfig, setActiveNav, setActiveItem 方法

**验收**:
- 异步加载正确处理
- 状态响应式更新

---

### T4: 创建布局样式

**文件**: `src/styles/layout.css`

**内容**:
- [ ] CSS 变量定义（颜色、尺寸）
- [ ] 三屏框架布局（Grid）
- [ ] 响应式断点
- [ ] 过渡动画

**验收**:
- 所有颜色使用 CSS 变量
- 布局符合 UI 规范约束

---

### T4: 开发 AppHeader.vue

**文件**: `src/components/layout/AppHeader.vue`

**内容**:
- [ ] Logo 和系统名称
- [ ] 一级导航标签（从 props 渲染）
- [ ] 当前选中高亮
- [ ] 点击事件 emit

**验收**:
- Props 符合 UI 契约
- 事件正确触发

---

### T6: 开发 SidebarNav.vue

**文件**: `src/components/layout/SidebarNav.vue`

**内容**:
- [ ] 分组标题渲染
- [ ] 二级菜单项渲染
- [ ] 当前选中高亮
- [ ] 点击事件 emit
- [ ] 整个侧边栏折叠/展开功能
- [ ] 分组独立展开/折叠

**验收**:
- Props 符合 UI 契约
- 正确响应 groups 变化
- 折叠状态正确切换

---

### T7: 开发 MainContent.vue

**文件**: `src/components/layout/MainContent.vue`

**内容**:
- [ ] 根据 activeItemId 显示欢迎页或内容区
- [ ] 显示当前内容标题
- [ ] 默认插槽（后续扩展）

**验收**:
- 最小高度 400px
- 支持插槽扩展
- 欢迎页正确显示

---

### T8: 开发 WelcomePage.vue

**文件**: `src/components/common/WelcomePage.vue`

**内容**:
- [ ] 欢迎标题
- [ ] 引导语
- [ ] 功能卡片（可选）

**验收**:
- 视觉美观
- 引导用户操作

---

### T9: 整合 App.vue

**文件**: `src/App.vue`

**内容**:
- [ ] 使用 useNavigation composable
- [ ] 组合布局组件
- [ ] 管理侧边栏折叠状态
- [ ] 协调状态传递

**验收**:
- 页面完整渲染
- 交互正常响应

---

### T10: 响应式适配

**内容**:
- [ ] 平板端：侧边栏可折叠
- [ ] 移动端 (<768px)：抽屉式侧边栏（overlay）
- [ ] 图表容器自适应

**验收**:
- 各断点布局正确
- 触控友好

---

### T11: 自检与验证

**检查项**:
- [ ] JSON 数据正确加载（fetch）
- [ ] 一级/二级标签切换正常
- [ ] 选中状态正确显示
- [ ] 侧边栏折叠/展开正常
- [ ] 分组展开/折叠正常
- [ ] 响应式布局适配
- [ ] CSS 变量全部使用规范定义
- [ ] 无 TypeScript 错误
- [ ] 无 console 警告/错误

---

## 状态流转

```
T1 (JSON) → T2 (类型) ─┐
                       ├→ T4+T5+T6+T7+T8 (组件) → T9 (整合) → T10 (响应式) → T11 (验证)
       T3 (composable)  │
       T4 (样式) ───────┘
```

---

## 里程碑

| 里程碑 | 完成条件 |
|--------|----------|
| M1: 数据层完成 | T1 + T2 + T3 完成 |
| M2: 组件完成 | T4 + T5 + T6 + T7 + T8 完成 |
| M3: 集成完成 | T9 完成 |
| M4: 发布就绪 | T10 + T11 完成 |
