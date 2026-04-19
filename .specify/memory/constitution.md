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

# UI 规范 v2.0 —— 分析工坊（The Analytical Atelier）

**适用范围**：所有前端组件、页面、弹窗、图表容器、按钮、卡片、标签等视觉元素

**设计理念**：超越"SaaS仪表盘"美学，通过**刻意不对称**与**色调深度**营造"雕刻"而非"绘制"的界面，为每天8+小时注视复杂数据的分析师提供冷静、专注的环境，让信息成为唯一主角。

**生效时间**：从本规范发布起，所有新开发组件必须符合本规范

**更新机制**：由设计负责人发起修订，经技术评审后同步至文档库

---

## 一、色彩系统

### 1.1 核心理念：冷峻临床光谱

调色板根植于"冷峻临床"光谱，使用高保真的白色和灰色范围定义结构，以高能"专业蓝"专用于行动和关键焦点。

### 1.2 "无线条"铁律

**强制规则**：禁止使用 1px 实线边框定义区块或容器。视觉边界必须通过背景色偏移实现。例如，侧边栏使用 `surface_container_low` 对应主舞台 `surface`。这创造了无缝、现代的界面，感觉是整合的而非框定的。

### 1.3 表面层级与嵌套

将 UI 视为一系列堆叠的物理层：

| 层级 | 语义名 | 色值 | 用途 |
|------|--------|------|------|
| 基底层 | `surface` | `#F7F9FC` | 主画布，页面主背景 |
| 分区块 | `surface_container_low` | `#F2F4F7` | 大布局块，如侧边栏或次要面板 |
| 信息载体 | `surface_container_lowest` | `#FFFFFF` | 卡片和主数据模块，使其在灰色基底上"弹出" |
| 强调层 | `surface_container_high` | `#E6E8EB` | 激活状态或卡片内嵌套内容 |
| 最强强调 | `surface_container_highest` | `#D1D3D6` | 列表项悬停态 |

| 类型 | 语义名 | 色值 | 使用场景 |
|------|--------|------|----------|
| 主色 | `primary` | `#0049DB` | 主要行动、关键焦点 |
| 主色容器 | `primary_container` | `#2962FF` | 渐变终点、活跃状态 |
| 主色文字 | `on_primary` | `#FFFFFF` | 主色背景上的文字 |
| 正面色 | `tertiary`（买入/上涨） | 绿色系 | 上涨标记、成功状态 |
| 警示色 | `tertiary`（卖出/下跌） | `#9E3500` | 下跌标记（重新诠释为精致暖调） |
| 文字主色 | `on_surface` | `#191C1E` | 标题、正文、说明文字（禁止纯黑 #000） |
| 文字次色 | `on_surface_variant` | `#44474E` | 标签、辅助说明 |
| 轮廓变体 | `outline_variant` | `#C3C5D8` | 幽灵边框（仅20%透明度） |

> ✅ **约束**：所有颜色必须使用 CSS 变量，禁止硬编码十六进制值

### 1.4 "玻璃与渐变"铁律

为临床美学注入"灵魂"：

- **CTA按钮**：使用 `primary`（#0049DB）到 `primary_container`（#2962FF）的 135° 线性渐变，增添触觉、优质深度
- **浮层/遮罩**：模态框或浮动提示使用 `surface_container_lowest` 85% 透明度 + `24px` 背景模糊，"玻璃拟态"确保用户不丢失底层数据的上下文

---

## 二、字体系统

### 2.1 核心理念：极端尺度对比

全平台使用 **Inter**，通过极端尺度对比而非切换字体实现编辑感。

| 类型 | 语义名 | 字重 | 字号 | 字间距 | 行高 | 使用场景 |
|------|--------|------|------|--------|------|----------|
| 展示 | `display-lg` | 400 | 3.5rem (56px) | -0.02em | — | "大数字"指标——市场的脉搏 |
| 标题 | `headline-sm` | 600 (Semi-Bold) | 1.5rem (24px) | — | — | 区块标题，锚定视线 |
| 正文 | `body-md` | 400 | 0.875rem (14px) | — | 1.5 | 长篇报告的工作马，保持呼吸感 |
| 标签 | `label-md` | 400 | 0.75rem (12px) | +0.05em | — | 全大写，"蓝图"技术美学 |

> ✅ **约束**：全局引入 Inter，禁止使用系统默认字体。数值/代码场景可使用 JetBrains Mono。

---

## 三、高度与深度

### 3.1 核心理念：深度是功能工具，不是装饰

### 3.2 分层原则

深度通过堆叠实现。将 `surface_container_lowest` 卡片放置在 `surface_container_low` 背景之上，自然对比产生的"抬起"效果比阴影更护眼。

### 3.3 环境阴影

当元素必须浮起（如下拉菜单），使用**环境阴影**：

- **颜色**：`on_surface`（#191C1E）6% 透明度
- **模糊**：32px
- **扩展**：-4px

这模拟自然光，防止标准 CSS 阴影的"浑浊"外观。

### 3.4 "幽灵边框"兜底

如因无障碍需要边框（如高密度数据表格），使用**幽灵边框**：`outline_variant`（#C3C5D8）**20% 透明度**。禁止使用 100% 不透明边框。

---

## 四、组件规范

### 4.1 按钮

| 类型 | 样式 |
|------|------|
| 主按钮 | 渐变填充（`primary` → `primary_container`，135°），`on_primary` 文字，8px 圆角 |
| 次要按钮 | `surface_container_high` 填充，`primary` 文字，无边框 |
| 幽灵按钮 | 无填充，`primary` 文字，仅用于低优先级操作如"取消" |

### 4.2 技术卡片与列表

- **铁律**：禁止使用分割线
- **间距**：使用 24px（1.5rem）垂直留白分隔项目
- **交互**：悬停时列表项或卡片背景色过渡为 `surface_container_highest`
- **边框**：禁止 1px 实线边框，仅通过背景色层级区分

### 4.3 输入字段

- **背景**：`surface_container_lowest`
- **边框**：幽灵边框（20% `outline_variant`）
- **聚焦态**：2px 实线 `primary`
- **结构**：标签必须使用 `label-md` 放置于字段上方 8px——禁止仅使用占位符文本

### 4.4 金融行情标记（专用）

- **上涨/买入**：绿色系
- **下跌/卖出**：`tertiary`（#9E3500），重新诠释为精致暖调
- **约束**：确保文字与表面色的对比度比 > 4.5:1

### 4.5 图表容器

- **背景**：`surface_container_lowest`（白色）
- **边框**：无，与周围面板通过背景色差异融合
- **高度**：自适应父容器，最小高度 400px
- **留白**：图表与周围控件之间至少 40px 填充
- **约束**：禁止设置 `overflow: hidden`，允许图表自由伸缩

---

## 五、图表集成规范（TradingView Lightweight Charts）

### 5.1 图表样式约定（国内A股习惯）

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

### 5.2 图表交互约定

- **十字光标**：必须显示当前价格、时间、MACD值
- **缩放**：支持滚轮缩放、拖拽平移
- **指标开关**：通过复选框控制是否显示能量柱、MACD线、信号线
- **标注框**：如"金叉"、"死叉"、"背离"等，使用半透明背景 + 边框 + 文字，位置随数据点自动绑定

---

## 六、响应式设计规范

### 6.1 断点系统

| 设备类型 | 宽度范围 | 布局调整 |
|----------|----------|----------|
| 桌面端 | ≥1024px | 三屏完整布局 |
| 平板端 | 768px - 1023px | 左侧菜单折叠为抽屉，主内容区自适应 |
| 手机端 | <768px | 左侧菜单隐藏，顶部导航折叠，图表容器占满屏幕 |

### 6.2 响应式约束

- 所有组件必须支持 `max-width: 100%`
- 图表容器在移动端必须自动缩放，保持纵横比
- 文字在小屏下自动换行，禁止溢出
- 按钮在移动端宽度至少 44px，便于触控

---

## 七、性能与无障碍规范

### 7.1 性能约束

- 图表渲染首次 < 100ms（1万条K线）
- 页面切换无白屏，过渡动画 < 300ms
- 所有图片/图标必须懒加载（除 Logo、图标库）

### 7.2 无障碍规范

- 所有交互元素必须有 `aria-label`
- 颜色对比度 ≥ 4.5:1（WCAG AA 标准）
- 键盘导航支持（Tab 切换、Enter 确认）
- 图表区域必须支持屏幕阅读器读取关键数据

---

## 八、设计准则速查

### ✅ 应该做的

- **拥抱留白**：如果布局感觉"紧"，加 16px 填充，再加 8px
- **使用色调偏移**：始终自问"能否用背景色变化而非线条来定义此区块？"
- **标准化圆角**：几乎所有元素使用 0.5rem（8px）圆角，保持"现代精密"感

### ❌ 禁止做的

- **禁止使用纯黑**：使用 `on_surface`（#191C1E）作为文字色，防止视觉疲劳
- **禁止使用 1px 实线边框**：这是让设计系统看起来像模板的最快方式
- **禁止拥挤数据**：金融图表需要"呼吸空间"，确保图表与周围控件之间至少 40px 填充
- **禁止使用重阴影**：如果阴影看起来像阴影，那就太深了——它应该看起来像"深度"
