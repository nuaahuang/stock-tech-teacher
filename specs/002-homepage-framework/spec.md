# 002 - 主页框架搭建

## 1. 概述与目标

搭建股票技术教学平台的主页面框架，实现：
- 顶部导航栏（系统名称 + 一级标签）
- 左侧侧边栏（二级目录）
- 右侧主内容区（留空，后续教学模块容器）

**核心约束**：
- 数据与页面分离，所有配置从 JSON 读取
- 遵循 `.specify/memory/constitution.md` 中的 UI 规范 v1.0

---

## 2. 功能需求

### 2.1 顶部导航栏 (AppHeader)

| 元素 | 说明 | 数据来源 |
|------|------|----------|
| Logo | 系统标识，固定显示 | `logo` 字段 |
| 系统名称 | 左侧品牌文字 | `systemName` 字段 |
| 一级标签 | 指标/形态/筹码/因子/缠论 | `navItems[]` |
| 右侧区域 | 用户头像等 | - |

**交互**：
- 点击一级标签切换内容区
- 当前选中标签高亮显示（Primary Blue）

### 2.2 左侧侧边栏 (SidebarNav)

| 元素 | 说明 | 数据来源 |
|------|------|----------|
| 二级目录 | 根据选中的一级标签显示对应子项 | `sidebarItems[]` |
| 分组标题 | 如"趋势指标"、"摆动指标" | `groups[]` |

**交互**：
- 点击二级项切换主内容
- 当前选中项高亮显示
- **分组可独立展开/折叠**（点击分组标题切换）
- **整个侧边栏可折叠**（桌面端图标模式，移动端抽屉式）
- 折叠状态**不持久化**，刷新页面恢复默认展开

**展开方式**：
- 桌面端 (≥1024px)：侧边栏可折叠为图标模式（仅显示图标）
- 移动端 (<768px)：抽屉式从左侧滑入，全屏覆盖

### 2.3 右侧主内容区 (MainContent)

- **初始显示欢迎页**（包含引导语、功能概览）
- 后续点击具体内容后替换为对应教学模块
- 最小高度 400px
- 支持响应式布局

---

## 3. 数据模型

### 3.1 数据加载方式

**异步 fetch 加载**，通过 `fetch('/data/navigation.json')` 在组件挂载时获取。

**原因**：支持运行时动态更新配置，未来可扩展为从后端 API 获取。

### 3.2 导航配置 (navigation.json)

```typescript
interface NavigationConfig {
  systemName: string;           // "股票技术教学"
  logo: {
    text: string;               // "ST"
    icon?: string;              // 可选图标
  };
  navItems: NavItem[];
  sidebarData: Record<string, SidebarGroup[]>;
}

interface NavItem {
  id: string;                    // "indicators"
  label: string;                 // "指标"
  icon?: string;
  defaultSidebar?: string;       // 默认侧边栏 key
}

interface SidebarGroup {
  title: string;                 // "趋势指标"
  items: SidebarItem[];
}

interface SidebarItem {
  id: string;                    // "macd"
  label: string;                 // "MACD"
  icon?: string;
  description?: string;          // 可选描述
}
```

### 3.2 示例数据

```json
{
  "systemName": "股票技术教学",
  "logo": { "text": "ST" },
  "navItems": [
    { "id": "indicators", "label": "指标", "defaultSidebar": "indicators" },
    { "id": "patterns", "label": "形态", "defaultSidebar": "patterns" },
    { "id": "chips", "label": "筹码", "defaultSidebar": "chips" },
    { "id": "factors", "label": "因子", "defaultSidebar": "factors" },
    { "id": "chanlun", "label": "缠论", "defaultSidebar": "chanlun" }
  ],
  "sidebarData": {
    "indicators": [
      {
        "title": "趋势指标",
        "items": [
          { "id": "macd", "label": "MACD" },
          { "id": "ma", "label": "移动平均线 MA" },
          { "id": "ema", "label": "指数移动平均 EMA" }
        ]
      },
      {
        "title": "摆动指标",
        "items": [
          { "id": "rsi", "label": "RSI 相对强弱" },
          { "id": "kdj", "label": "KDJ 随机指标" },
          { "id": "wr", "label": "WR 威廉指标" }
        ]
      }
    ]
  }
}
```

---

## 4. UI 规范约束

| 元素 | 规范 |
|------|------|
| 顶部导航高度 | 64px |
| 侧边栏宽度 | 240px |
| 主内容区最小高度 | 400px |
| 字体 | Inter + JetBrains Mono |
| 颜色变量 | 使用 constitution.md 定义的 CSS 变量 |
| 布局 | CSS Grid + Flexbox，禁止 float |
| 响应式断点 | ≥1024px / 768-1023px / <768px |

---

## 5. 文件结构

```
src/
├── data/
│   └── navigation.json          # 导航配置数据（移动到 public/data/）
├── components/
│   ├── layout/
│   │   ├── AppHeader.vue        # 顶部导航栏
│   │   ├── SidebarNav.vue       # 左侧侧边栏（可折叠）
│   │   └── MainContent.vue      # 右侧主内容区
│   ├── common/
│   │   └── WelcomePage.vue      # 欢迎页
│   └── App.vue                  # 根组件（整合布局）
├── composables/
│   └── useNavigation.ts         # 导航状态管理（组合式函数）
└── styles/
    └── layout.css               # 布局样式

public/
├── data/
│   └── navigation.json          # 导航配置数据
└── prototypes/
    └── homepage-prototype.png   # 原型设计图（已有）
```

**图标方案**：使用 UnoCSS 内置图标（`i-` 前缀）

---

## 6. 验收标准

| ID | 标准 | 验证方式 |
|----|------|----------|
| V1 | 一级标签从 JSON 渲染（fetch） | 修改 JSON 后 UI 同步更新 |
| V2 | 二级目录根据一级标签切换 | 点击不同标签显示不同侧边栏 |
| V3 | 当前选中状态正确高亮 | 视觉验证 |
| V4 | 响应式布局正常 | 缩放浏览器窗口 |
| V5 | CSS 变量全部使用规范定义的颜色 | 代码审查 |
| V6 | 图表容器预留完整 | 可后续直接集成 TradingView |
| V7 | 侧边栏可折叠/展开 | 点击折叠按钮，视觉验证 |
| V8 | 分组可独立展开/折叠 | 点击分组标题切换 |
| V9 | 移动端抽屉式侧边栏 | 手机尺寸下验证 |
| V10 | 欢迎页正确显示 | 初始状态验证 |
