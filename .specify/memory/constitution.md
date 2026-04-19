<!--
Sync Impact Report
- Version change: N/A -> 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Performance-First Financial Rendering
  - [PRINCIPLE_2_NAME] -> II. Data Authenticity and Neutrality
  - [PRINCIPLE_3_NAME] -> III. Teaching-First Experience Design
  - [PRINCIPLE_4_NAME] -> IV. Deterministic Chart Lifecycle and Memory Safety
  - [PRINCIPLE_5_NAME] -> V. Type Safety, Telemetry, and Error Boundaries
- Added sections:
  - Technical Architecture Constraints
  - Project Structure and Delivery Workflow
- Removed sections:
  - None
- Templates requiring updates:
  - ✅ updated: .specify/templates/plan-template.md
  - ✅ updated: .specify/templates/spec-template.md
  - ✅ updated: .specify/templates/tasks-template.md
  - ⚠ pending: .specify/templates/commands/*.md (directory not present in current project)
- Deferred TODOs:
  - TODO(RATIFICATION_DATE): original ratification date was not provided
-->
# Financial Visualization Teaching Tool Constitution

## Core Principles

### I. Performance-First Financial Rendering
All chart interactions MUST sustain 60 FPS under normal operation. The system MUST
render 50,000 candlesticks with initial chart readiness under 50ms in optimized
benchmark scenarios and under 100ms for 10,000 bars in baseline scenarios.
Implementations MUST use viewport-based rendering and MUST NOT render full history
eagerly when only a subset is visible.

Rationale: Learners can only build chart intuition when scrolling, zooming, and
crosshair movement remain smooth and deterministic.

### II. Data Authenticity and Neutrality
Teaching data and real-time market data MUST be logically isolated. Any teaching or
simulated dataset MUST display the watermark text "模拟数据，仅供教学使用". Product
language MUST remain neutral and MUST NOT use promotional or investment-guidance
phrasing such as "推荐", "买入", or "必涨". Use neutral phrases such as "案例展示" and
"历史模拟".

Rationale: The tool teaches interpretation skills, not investment advice.

### III. Teaching-First Experience Design
The interface MUST support progressive complexity with switchable beginner and expert
modes. Learning-critical interactions MUST include explicit visual focus guidance,
including highlight transitions, contrast emphasis, or zoom focus.

Rationale: Different user maturity levels require different cognitive load and
interaction density.

### IV. Deterministic Chart Lifecycle and Memory Safety
TradingView Lightweight Charts instances MUST be managed through Vue refs and cleaned
on component unmount. Direct DOM manipulation for chart mounting is prohibited.
Batch data updates MUST use `setData` for full-series refreshes; per-item update loops
for bulk refresh are prohibited. Chart options and heavyweight static objects SHOULD
use `markRaw` to avoid unnecessary proxy overhead.

Rationale: Deterministic lifecycle and memory release are required to prevent leaks
and preserve frame stability during long sessions.

### V. Type Safety, Telemetry, and Error Boundaries
TypeScript strictness MUST remain enabled (`strict`, `exactOptionalPropertyTypes`,
`noUncheckedIndexedAccess`). Financial domain types MUST be explicit and SHOULD use
branded types for semantically distinct numeric values. The runtime MUST include
performance marks for chart initialization, data loading, and frame updates, and MUST
implement chart-level error boundaries with exception capture for observability.

Rationale: Teaching credibility depends on predictable behavior, diagnosable failures,
and compile-time correctness guarantees.

## Technical Architecture Constraints

- Mandatory stack:
  - Vue 3.4+ with Composition API and `<script setup>`
  - Vite 5.x
  - TradingView Lightweight Charts 4.x
  - Pinia 2.x
  - TypeScript 5.x
  - UnoCSS with custom design system (third-party UI libraries prohibited)
- Compliance red lines:
  - All chart views MUST include watermark text: "模拟数据，仅供教学使用"
  - UI MUST include persistent risk notice: "市场有风险，投资需谨慎"
  - Real-money trading interfaces and real-fund account connectivity are prohibited
  - Teaching cases MUST pass manual content review before release
- Performance baselines:
  - First load under 2s (Lighthouse)
  - Interaction latency under 50ms (DevTools)
  - Memory growth under 50MB/hour (Memory Profiler)
  - Scrolling smoothness at 60 FPS (FPS Meter)

## Project Structure and Delivery Workflow

- Source layout SHOULD follow:
  - `src/core/charts`, `src/core/indicators`, `src/core/data`
  - `src/components/charts`, `src/components/controls`, `src/components/learning`
  - `src/stores`
  - `src/styles/themes`, `src/styles/charts`
- Branch naming MUST reflect intent:
  - `feat/<topic>`, `fix/<topic>`, `perf/<topic>`
- Commit messages MUST use conventional, scope-aware format:
  - `feat(chart): ...`, `perf(indicators): ...`, `fix(crosshair): ...`
- Review gates MUST verify:
  - chart instance disposal and memory safety
  - large-dataset rendering performance targets
  - complete TypeScript typing for financial data paths
  - mobile touch interaction quality
  - memory leak checks under long-session usage

## Governance

This constitution is the highest-priority engineering policy for this repository.
All plans, specs, and tasks MUST include explicit constitution compliance checks.
Any pull request that violates a MUST requirement is non-compliant and MUST be
blocked until corrected or a documented exception is ratified.

Amendment policy:
- Changes require a documented rationale, impacted artifact list, and migration notes.
- Versioning follows semantic rules:
  - MAJOR: incompatible governance changes or principle removals/redefinitions
  - MINOR: new principle/section or materially expanded guidance
  - PATCH: clarifications without behavioral governance change

Compliance review policy:
- Constitution checks are required at planning start and design completion.
- Tasks MUST include explicit work items for performance, telemetry, and compliance
  constraints when relevant to the feature scope.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): original adoption date not provided | **Last Amended**: 2026-04-18

---

# UI 规范 v1.0

**适用范围**：所有前端组件、页面、弹窗、图表容器、按钮、卡片、标签等视觉元素

**生效时间**：从本规范发布起，所有新开发组件必须符合本规范

**更新机制**：由设计负责人发起修订，经技术评审后同步至文档库

---

## 一、基础视觉系统

### 1.1 色彩系统

| 类型 | 名称 | 值 | 使用场景 |
|------|------|-----|----------|
| 主色调 | Primary Blue | `#2563EB` | 按钮、选中态、标题强调 |
| 辅助色 | Accent Red | `#EF5350` | 警示、风险提示、K线下跌、能量柱正值 |
| 辅助色 | Accent Green | `#26A69A` | K线上涨、能量柱负值、成功状态、金叉标记 |
| 背景色 | Background Dark | `#F9FAFB` | 页面主背景 |
| 背景色 | Surface White | `#FFFFFF` | 卡片、面板、图表容器 |
| 边框色 | Border Gray | `#E5E7EB` | 分割线、边框、输入框 |
| 文字主色 | Text Primary | `#111827` | 标题、正文、说明文字 |
| 文字次色 | Text Secondary | `#6B7280` | 标签、辅助说明、次要信息 |
| 文字禁用 | Text Disabled | `#9CA3AF` | 禁用状态、占位符 |
| 警示色 | Warning Amber | `#F59E0B` | 风险警示、注意提示 |
| 图表背景 | Chart BG | `#FFFFFF` | TradingView 图表区域背景 |

> ✅ **约束**：所有颜色必须使用 CSS 变量，禁止硬编码十六进制值

### 1.2 字体系统

| 类型 | 字体 | 字重 | 字号 | 行高 | 使用场景 |
|------|------|------|------|------|----------|
| 标题 H1 | Inter | 700 | 24px | 32px | 页面主标题（如"MACD深度互动课堂"） |
| 标题 H2 | Inter | 600 | 18px | 24px | 区块标题（如"实战场景库"） |
| 标题 H3 | Inter | 500 | 16px | 20px | 小标题、卡片标题 |
| 正文 | Inter | 400 | 14px | 20px | 描述文字、参数说明 |
| 辅助文字 | Inter | 400 | 12px | 16px | 时间、标签、状态提示 |
| 代码/数值 | JetBrains Mono | 400 | 14px | 20px | 图表数值、参数值、技术术语 |

> ✅ **约束**：全局引入 Inter 和 JetBrains Mono，禁止使用系统默认字体

### 1.3 间距与网格系统

- **基准单位**：8px（所有 margin/padding 必须是 8 的倍数）
- **容器最大宽度**：1200px（居中布局）
- **内边距**：卡片/面板默认 `padding: 24px`
- **外边距**：区块间 `margin-bottom: 24px`
- **图表区域留白**：上下左右各 16px

---

## 二、布局结构规范（三屏框架）

### 2.1 页面整体结构

```
┌─────────────────────────────────────────────────────────┐
│                    顶部导航栏 (AppHeader)                │
├──────────────────────────────┬──────────────────────────┤
│                              │                          │
│   左侧菜单栏 (SidebarNav)    │   右侧主内容区 (MainContent) │
│                              │                          │
└──────────────────────────────┴──────────────────────────┘
```

- **顶部导航栏**：高度 64px，包含 Logo、导航标签（指标/形态/筹码/缠论/因子）、用户头像
- **左侧菜单栏**：宽度 240px，固定位置，可折叠（移动端），包含课程分类、技术指标列表
- **右侧主内容区**：自适应剩余宽度，包含图表容器、参数设置、核心要点、实战场景库

> ✅ **约束**：布局必须基于 CSS Grid + Flexbox，禁止使用 float 或绝对定位

---

## 三、组件样式规范

### 3.1 按钮 (Button)

| 类型 | 样式 |
|------|------|
| 主按钮 | Primary Blue，圆角 8px，padding: 12px 24px，字体 14px，字重 500 |
| 次要按钮 | Border Gray，背景透明，hover 时背景变为 #F3F4F6 |
| 危险按钮 | Accent Red，用于"删除"、"重置"等危险操作 |
| 禁用状态 | 背景 #E5E7EB，文字 #9CA3AF |

### 3.2 卡片 (Card)

- 背景色：Surface White
- 边框：1px solid Border Gray
- 圆角：8px
- 阴影：`0 1px 3px rgba(0,0,0,0.1)`
- 内边距：24px
- 标题区：顶部留 16px，标题字体 H3

### 3.3 标签 (Tag)

- 背景色：Background Dark
- 文字色：Text Secondary
- 圆角：4px
- 字体：12px
- 尺寸：小号（20px 高），中号（28px 高）

### 3.4 参数滑块 (Slider)

- 轨道：背景 #E5E7EB，高度 4px
- 滑钮：圆形，直径 16px，背景 Primary Blue
- 刻度值：字体 12px，Text Secondary
- 单位标识：如"天"、"周期"，紧贴数值右侧

### 3.5 图表容器 (Chart Container)

- 背景色：Chart BG（白色）
- 边框：无，与卡片融合
- 高度：自适应父容器，最小高度 400px
- 预留 TradingView 集成点：`<div id="chart-container" class="chart-container"></div>`

> ✅ **约束**：图表容器不得设置 `overflow: hidden`，允许图表自由伸缩

---

## 四、图表集成规范（TradingView Lightweight Charts）

### 4.1 图表样式约定（国内A股习惯）

- **K线颜色**：
  - 上涨（收盘价 > 开盘价）：红色（#EF5350）
  - 下跌（收盘价 < 开盘价）：绿色（#26A69A）

- **均线颜色**：
  - 快线：蓝色（Primary Blue）
  - 慢线：橙色（#F59E0B）或灰色（#6B7280）

- **能量柱（MACD柱）**：
  - 零轴上方（MACD值 > 0）：红色（#EF5350）
  - 零轴下方（MACD值 < 0）：绿色（#26A69A）

- **网格线**：浅灰（#E5E7EB），虚线，透明度 30%
- **坐标文字**：字体 12px，Text Secondary

### 4.2 图表交互约定

- **十字光标**：必须显示当前价格、时间、MACD值
- **缩放**：支持滚轮缩放、拖拽平移
- **指标开关**：通过复选框控制是否显示能量柱、MACD线、信号线
- **标注框**：如"金叉"、"死叉"、"背离"等，使用半透明背景 + 边框 + 文字，位置随数据点自动绑定

---

## 五、响应式设计规范

### 5.1 断点系统

| 设备类型 | 宽度范围 | 布局调整 |
|----------|----------|----------|
| 桌面端 | ≥1024px | 三屏完整布局 |
| 平板端 | 768px - 1023px | 左侧菜单折叠为抽屉，主内容区自适应 |
| 手机端 | <768px | 左侧菜单隐藏，顶部导航折叠，图表容器占满屏幕 |

### 5.2 响应式约束

- 所有组件必须支持 `max-width: 100%`
- 图表容器在移动端必须自动缩放，保持纵横比
- 文字在小屏下自动换行，禁止溢出
- 按钮在移动端宽度至少 44px，便于触控

---

## 六、性能与无障碍规范

### 6.1 性能约束

- 图表渲染首次 < 100ms（1万条K线）
- 页面切换无白屏，过渡动画 < 300ms
- 所有图片/图标必须懒加载（除 Logo、图标库）

### 6.2 无障碍规范

- 所有交互元素必须有 `aria-label`
- 颜色对比度 ≥ 4.5:1（WCAG AA 标准）
- 键盘导航支持（Tab 切换、Enter 确认）
- 图表区域必须支持屏幕阅读器读取关键数据
